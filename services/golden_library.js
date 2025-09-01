// services/golden_library.js
let library = [];

export function storeBook(book) {
  library.push({ ...book, storedAt: Date.now() });
  if (library.length > 5000) library = library.slice(-5000);
  return book;
}

export function listBooks() {
  return library;
}

export function clearLibrary() {
  library = [];
}
