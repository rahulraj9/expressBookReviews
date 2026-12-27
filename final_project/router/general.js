const express = require("express");
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  let isDuplicateUser = users.filter((user)=> user.username === username)
  if(isDuplicateUser.length > 0){
     return res.status(409).json({ message: "User already exists!" });
  }
  if (username && password) {
    users.push({ username: username, password: password });
     return res.status(201).json({ message: "User successfully registred. Now you can login" });
  }
 return res.status(400).json({message: "Unable to register user. Username and/or password not provided"});
});

// Get the book list available in the shop
public_users.get("/", function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get("/isbn/:isbn", function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).send(JSON.stringify(book, null, 4));
});

// Get book details based on author
public_users.get("/author/:author", function (req, res) {
  const author = req.params.author;
  const bookByAuthor = Object.values(books).filter(
    (item) => item.author === author,
  );
  if (bookByAuthor.length > 0) {
    return res.status(200).send(JSON.stringify(bookByAuthor, null, 4));
  } else {
    return res.status(404).send(`Book with author name ${author} not found.`);
  }
});

// Get all books based on title
public_users.get("/title/:title", function (req, res) {
  const title = req.params.title;
  const bookBytitle = Object.values(books).filter((item) => item.title === title);
  if (bookBytitle.length > 0) {
    return res.status(200).send(JSON.stringify(bookBytitle, null, 4));
  } else {
    return res.status(404).send(`Book with title name ${title} not found.`);
  }
});

//  Get book review
public_users.get("/review/:isbn", function (req, res) {
  const isbn = req.params.isbn;
  const bookByIsbn = books[isbn];
  if (!bookByIsbn) {
    return res.status(404).send(`Book with isbn  ${isbn} not found.`);
  }
  const bookReview = bookByIsbn.reviews;
  if (!bookReview || Object.keys(bookReview).length === 0) {
    return res.status(404).send(`Book review not found.`);
  }

  return res.status(200).json({ reviews: bookReview });
});

module.exports.general = public_users;
