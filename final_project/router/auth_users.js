const express = require("express");
const jwt = require("jsonwebtoken");
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
  return users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => {
  return users.some(
    (user) => user.username === username && user.password === password,
  );
};

//only registered users can login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required",
    });
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({
      message: "Invalid username or password",
    });
  }
  const token = jwt.sign({ username }, "access", { expiresIn: "1h" });
  req.session.authorization = {
    token: token,
    username: username,
  };

  return res.status(200).json({
    message: "User successfully logged in",
    token: token,
  });
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.user.username;
  const review = req.query.review;

  if (!books[isbn]) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  if (!review) {
    return res.status(400).json({
      message: "Review is required",
    });
  }

  if (!books[isbn].reviews) {
    books[isbn].reviews = {};
  }

  books[isbn].reviews[username] = review;

  return res.status(200).json({
    message: "Review added successfully",
    reviews: books[isbn].reviews,
  });
});

//Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username; // Retrieve username from session
  const bookByIsbn = books[isbn];
  
  if (!bookByIsbn) {
    return res.send(`Book with isbn ${isbn} not found.`);
  }
  if (!books[isbn].reviews[username]) {
    return res.status(404).json({
      message: `The user ${username} has no review on book with isbn ${isbn}`,
    });
  }
  delete books[isbn].reviews[username];

  return res.status(200).json({
    message: `Review deleted for user ${username} on book with isbn ${isbn}`,
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
