import api from './api';

export const bookService = {
  // Get all books with pagination
  getAllBooks: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await api.get('/books', {
      params: { page, size, sortBy, sortDir },
    });
    return response; // Backend trả về Page object trực tiếp
  },

  // Search books
  searchBooks: async (query, page = 0, size = 10) => {
    const response = await api.get('/books', {
      params: { search: query, page, size },
    });
    return response; // Backend trả về Page object trực tiếp
  },

  // Get book by ID
  getBookById: async (id) => {
    const response = await api.get(`/books/${id}`);
    return response; // Backend trả về BookResponse trực tiếp
  },

  // Create book (ADMIN only)
  createBook: async (bookData) => {
    const response = await api.post('/books', bookData);
    return response; // Backend trả về BookResponse trực tiếp
  },

  // Update book (ADMIN only)
  updateBook: async (id, bookData) => {
    const response = await api.put(`/books/${id}`, bookData);
    return response; // Backend trả về BookResponse trực tiếp
  },

  // Delete book (ADMIN only)
  deleteBook: async (id) => {
    const response = await api.delete(`/books/${id}`);
    return response; // Backend trả về ApiResponse
  },
};

