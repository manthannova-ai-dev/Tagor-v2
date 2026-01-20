
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <U8g2lib.h>
#include <Preferences.h>
#include "qrcode.h"

// ================= CONFIG =================
const char* ssid = "chavan";
const char* password = "pRATEEK@2003?.";

// Dynamic configuration - will be fetched from server
String apiBaseUrl = "";
String apiHost = "";
int apiPort = 5001;
const String roomId = "ROOM-101";

// Fallback IP for initial config fetch (your laptop's typical IP)
const String fallbackConfigUrl = "http://192.168.1.25:5001/api/config/network";

// ================= GLOBAL =================
U8G2_SH1106_128X64_NONAME_F_HW_I2C u8g2(U8G2_R0, /* reset=*/ U8X8_PIN_NONE);
QRCode qrcode;
String currentQrData = "";
unsigned long lastCheckTime = 0;
const unsigned long checkInterval = 3000; // Check every 3 seconds

// ================= DISPLAY HELPERS =================
void showQRCode(const char* data) {
  if (String(data) == currentQrData) return; // No change
  currentQrData = String(data);

  // Force clear the entire display
  u8g2.clearDisplay();
  u8g2.clearBuffer();
  
  // Create the QR code
  uint8_t qrcodeData[qrcode_getBufferSize(3)];
  qrcode_initText(&qrcode, qrcodeData, 3, ECC_LOW, data);

  int scale = 2;  
  int qrSize = qrcode.size * scale;
  int offsetX = (128 - qrSize) / 2;
  int offsetY = (64 - qrSize) / 2;

  // 1. Draw White Background (Quiet Zone)
  // We draw a box slightly larger than the QR code to ensure a clean border
  u8g2.setDrawColor(1); // Set color to WHITE
  u8g2.drawBox(offsetX - 4, offsetY - 4, qrSize + 8, qrSize + 8);

  // 2. Draw Modules (Black on White)
  u8g2.setDrawColor(0); // Set color to BLACK (to "erase" pixels from the white box)
  for (uint8_t y = 0; y < qrcode.size; y++) {
    for (uint8_t x = 0; x < qrcode.size; x++) {
      if (qrcode_getModule(&qrcode, x, y)) {
        u8g2.drawBox(offsetX + x * scale, offsetY + y * scale, scale, scale);
      }
    }
  }
  
  u8g2.sendBuffer();
}

void showIdleScreen() {
  if (currentQrData == "IDLE") return;
  currentQrData = "IDLE";

  // Force clear the entire display
  u8g2.clearDisplay();
  u8g2.clearBuffer();
  
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.drawStr(30, 20, "Tagor V2");
  u8g2.setFont(u8g2_font_6x10_tr);
  u8g2.drawStr(10, 40, "Room: ROOM-101");
  u8g2.drawStr(20, 55, "Waiting...");
  u8g2.sendBuffer();
}

void showMessage(const char* msg) {
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_6x10_tr);
  u8g2.drawStr(0, 30, msg);
  u8g2.sendBuffer();
}

// ================= CONFIG FETCH =================
Preferences preferences;

bool fetchServerConfig() {
  HTTPClient http;
  
  // Try to fetch config from server
  Serial.println("Fetching server config...");
  http.begin(fallbackConfigUrl);
  http.setTimeout(5000);
  int httpCode = http.GET();
  
  if (httpCode == 200) {
    String payload = http.getString();
    StaticJsonDocument<512> doc;
    
    if (deserializeJson(doc, payload) == DeserializationError::Ok) {
      apiHost = doc["host"].as<String>();
      apiPort = doc["port"].as<int>();
      apiBaseUrl = doc["apiUrl"].as<String>();
      
      // Save to preferences
      preferences.putString("api_host", apiHost);
      preferences.putInt("api_port", apiPort);
      preferences.putString("api_url", apiBaseUrl);
      
      Serial.println("✅ Config fetched successfully");
      Serial.println("API URL: " + apiBaseUrl);
      http.end();
      return true;
    }
  }
  
  Serial.println("⚠️ Could not fetch config, using saved or fallback");
  http.end();
  return false;
}

void loadConfig() {
  preferences.begin("tagor", false);
  
  // Try to load saved config
  apiHost = preferences.getString("api_host", "");
  apiPort = preferences.getInt("api_port", 5001);
  apiBaseUrl = preferences.getString("api_url", "");
  
  if (apiBaseUrl.length() > 0) {
    Serial.println("Loaded saved config: " + apiBaseUrl);
  } else {
    Serial.println("No saved config, will fetch from server");
  }
}

// ================= MAIN =================
void setup() {
  Serial.begin(115200);
  
  // Display Init
  Wire.begin(21, 22);
  
  // Force clear any previous content
  u8g2.clearDisplay();
  u8g2.clearBuffer();
  u8g2.sendBuffer();
  
  currentQrData = ""; // Reset state
  u8g2.begin();
  u8g2.setContrast(100); // Reduced brightness to prevent glare
  showMessage("Connecting WiFi...");

  // WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected");
  showMessage("WiFi Connected!");
  delay(1000);
  
  // Load and fetch configuration
  showMessage("Loading config...");
  loadConfig();
  
  // Try to fetch fresh config from server
  if (fetchServerConfig()) {
    showMessage("Config updated!");
  } else if (apiBaseUrl.length() == 0) {
    // No config available, use fallback
    apiBaseUrl = "http://192.168.1.25:5001";
    showMessage("Using fallback");
  }
  
  delay(1000);
  Serial.println("Server URL: " + apiBaseUrl + "/api/attendance/iot/" + roomId);
  
  // Force idle screen display on startup
  currentQrData = ""; // Reset to force redraw
  showIdleScreen();
  
  // Do an immediate poll to get current state
  lastCheckTime = 0;
}

void loop() {
  if (millis() - lastCheckTime > checkInterval) {
    lastCheckTime = millis();
    
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String serverUrl = apiBaseUrl + "/api/attendance/iot/" + roomId;
      http.begin(serverUrl);
      int httpCode = http.GET();

      if (httpCode > 0) {
        String payload = http.getString();
        // Serial.println(payload);
        
        StaticJsonDocument<512> doc;
        DeserializationError error = deserializeJson(doc, payload);

        if (!error) {
          bool active = doc["active"];
          if (active) {
            const char* qr = doc["qr_data"];
            showQRCode(qr);
          } else {
            showIdleScreen();
          }
        }
      } else {
        Serial.printf("HTTP Error: %d\n", httpCode);
      }
      http.end();
    }
  }
}
