
// Dynamic API Configuration
let API_BASE_URL = 'http://localhost:5001';

// Fetch dynamic config on app start
export async function initializeConfig() {
    try {
        // Try multiple possible locations
        const possibleUrls = [
            'http://localhost:5001/api/config/network',
            `${window.location.protocol}//${window.location.hostname}:5001/api/config/network`
        ];

        for (const url of possibleUrls) {
            try {
                const response = await fetch(url, {
                    method: 'GET',
                    cache: 'no-cache',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const config = await response.json();
                    API_BASE_URL = config.apiUrl;
                    console.log('✅ API Config loaded:', API_BASE_URL);
                    return API_BASE_URL;
                }
            } catch (err) {
                // Try next URL
                continue;
            }
        }
        
        console.warn('⚠️ Could not fetch dynamic config, using default:', API_BASE_URL);
    } catch (error) {
        console.warn('⚠️ Config fetch error, using default:', API_BASE_URL);
    }
    
    return API_BASE_URL;
}

export function getApiUrl() {
    return API_BASE_URL;
}

// For backward compatibility
export { API_BASE_URL };
