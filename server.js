const express = require('express');
const app = express();

// Middleware to parse the "form" data sent by the user
app.use(express.urlencoded({ extended: true }));

// 1. The "Database"
// We use a simple array to store comments. 
// (In a real app, this would be SQL or MongoDB).
let comments = [];

// 2. The Page Route (GET /)
// This simulates "Alice" visiting the profile.
app.get('/', (req, res) => {
    // We build the HTML string manually to demonstrate the vulnerability easily.
    let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>XSS Demo</title>
            <style>body { font-family: sans-serif; padding: 20px; }</style>
        </head>
        <body>
            <h1>Vulnerable Comment Feed</h1>
            <p>Post a comment. (Try: <code>&lt;script&gt;alert('Hacked')&lt;/script&gt;</code>)</p>
            
            <form action="/post-comment" method="POST">
                <input type="text" name="userComment" placeholder="Enter comment..." style="width: 300px;">
                <button type="submit">Post</button>
            </form>

            <hr>
            <h2>Recent Comments:</h2>
            <div>
    `;

    // VULNERABLE PART:
    // We loop through our 'database' and paste the strings DIRECTLY into the HTML.
    // We are NOT "escaping" or "sanitizing" the characters.
    comments.forEach(comment => {
        html += `<div style="border:1px solid #ddd; padding:10px; margin:5px;">${comment}</div>`;
    });

    html += `
            </div>
        </body>
        </html>
    `;

    // Send the final HTML to the browser
    res.send(html);
});

// 3. The Post Route (POST /post-comment)
// This receives Eve's data and saves it.
app.post('/post-comment', (req, res) => {
    const newComment = req.body.userComment;
    comments.push(newComment); // Save to "Database"
    res.redirect('/'); // Refresh the page
});

// Start the server (Render sets the PORT environment variable)
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
