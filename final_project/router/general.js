const express = require("express");
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  let isDuplicateUser = users.filter((user) => user.username === username);
  if (isDuplicateUser.length > 0) {
    return res.status(409).json({ message: "User already exists!" });
  }
  if (username && password) {
    users.push({ username: username, password: password });
    return res
      .status(201)
      .json({ message: "User successfully registred. Now you can login" });
  }
  return res
    .status(400)
    .json({
      message: "Unable to register user. Username and/or password not provided",
    });
});

// Get the book list available in the shop
// Task 10: Get the book list available in the shop using Promise / async-await
public_users.get("/", async function (req, res) {
  try {
    const getBooks = () =>
      new Promise((resolve, reject) => {
        if (books) {
          resolve(books);
        } else {
          reject(new Error("Books not found"));
        }
      });

    const bookList = await getBooks();
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Task 11: Get book details based on ISBN using Promise callbacks
public_users.get("/isbn/:isbn", function (req, res) {
  const isbn = req.params.isbn;
  const getBookByISBN = new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve(book);
    } else {
      reject(new Error("Book not found"));
    }
  });

  getBookByISBN
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
});

// Task 12: Get book details based on Author using async-await
public_users.get("/author/:author", async function (req, res) {
  try {
    const author = req.params.author;
    const getBooksByAuthor = () =>
      new Promise((resolve, reject) => {
        const bookByAuthor = Object.values(books).filter(
          (item) => item.author === author,
        );
        if (bookByAuthor.length > 0) {
          resolve(bookByAuthor);
        } else {
          reject(new Error(`Book with author name ${author} not found.`));
        }
      });

    const result = await getBooksByAuthor();
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Task 13: Get all books based on Title using Promise callbacks
public_users.get("/title/:title", function (req, res) {
  const title = req.params.title;
  const getBooksByTitle = new Promise((resolve, reject) => {
    const bookByTitle = Object.values(books).filter(
      (item) => item.title === title,
    );
    if (bookByTitle.length > 0) {
      resolve(bookByTitle);
    } else {
      reject(new Error(`Book with title name ${title} not found.`));
    }
  });

  getBooksByTitle
    .then((result) => res.status(200).send(JSON.stringify(result, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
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
