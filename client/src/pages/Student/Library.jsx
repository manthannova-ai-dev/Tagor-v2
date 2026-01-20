import React from 'react';

const Library = () => {
    return (
        <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3>My Library Books</h3>
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>No books issued currently.</p>
        </div>
    );
};

export default Library;
