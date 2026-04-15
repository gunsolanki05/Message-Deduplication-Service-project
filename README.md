# Message Deduplication Service

A complete full-stack application designed to identify and prevent duplicate message processing using SHA-256 hashing and MongoDB. Includes both a RESTful API backend and a modern web frontend.

## Features

- **SHA-256 Hashing**: Generates unique identifiers for any JSON or string message.
- **Deduplication Logic**: Automatically blocks messages that have already been processed.
- **Scalable Storage**: Leverages MongoDB with indexing for fast lookups.
- **RESTful API**: Simple API for submission, retrieval, and management.
- **Modern Web Frontend**: User-friendly interface to interact with the service.
- **Real-time Feedback**: Instant results for message submission and hash checking.

## Project Structure

```text
├── src/
│   ├── config/          # Database connection
│   ├── controllers/     # Business logic & hashing
│   ├── models/          # Mongoose schema
│   ├── routes/          # API endpoint definitions
│   └── server.js        # Entry point
├── public/              # Frontend static files
│   ├── index.html       # Main web interface
│   ├── styles.css       # Modern CSS styling
│   └── script.js        # Frontend JavaScript
├── .env                 # Configuration
└── package.json         # Dependencies & scripts
```

## Setup Instructions

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Configure Environment**:
   Update `.env` with your MongoDB URI:

   ```env
   MONGODB_URI=mongodb://localhost:27017/deduplication_service
   PORT=3000
   NODE_ENV=development
   ```

3. **Start MongoDB**:
   Make sure MongoDB is running on your system.

4. **Start the Service**:

   ```bash
   # Production mode
   npm start

   # Development mode (with nodemon)
   npm run dev
   ```

5. **Access the Application**:
   - **Web Frontend**: Open `http://localhost:3000` in your browser
   - **API Root**: Visit `http://localhost:3000/` for API information

## Frontend Features

The web interface provides an intuitive way to interact with the deduplication service:

- **Submit Messages**: Enter any text or JSON message to check for duplicates
- **Real-time Feedback**: Instant results showing acceptance or duplicate detection
- **View Stored Messages**: Browse all processed messages with their hashes and timestamps
- **Hash Lookup**: Check if a specific SHA-256 hash exists in the database
- **Clear Database**: Reset the deduplication store (admin function)
- **Responsive Design**: Works on desktop and mobile devices

## API Usage

### 1. Submit Message

**POST** `/api/messages`

```json
{
  "message": {
    "id": 123,
    "user": "Alice",
    "text": "Hello World"
  }
}
```

- **201 Created**: Message accepted.
- **409 Conflict**: Duplicate detected.

### 2. View All Hashes

**GET** `/api/messages`

- Returns a list of all processed message hashes with timestamps.

### 3. Check Specific Hash

**GET** `/api/messages/:hash`

- Check if a specific SHA-256 hash exists in the database.

### 4. Clear Store

**DELETE** `/api/messages`

- Wipes the deduplication database (use with caution).

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Hashing**: Crypto (SHA-256)
