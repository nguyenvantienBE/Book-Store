package com.nguyenvantien.demo.service;

import com.nguyenvantien.demo.dto.BookCreateRequest;
import com.nguyenvantien.demo.dto.BookResponse;
import com.nguyenvantien.demo.dto.BookUpdateRequest;
import com.nguyenvantien.demo.dto.NotificationMessage;
import com.nguyenvantien.demo.entity.Book;
import com.nguyenvantien.demo.exception.DuplicateResourceException;
import com.nguyenvantien.demo.exception.ResourceNotFoundException;
import com.nguyenvantien.demo.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookService {

    private final BookRepository bookRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public Page<BookResponse> getAllBooks(String search, Pageable pageable) {
        Page<Book> books;

        if (search != null && !search.trim().isEmpty()) {
            books = bookRepository.searchBooks(search.trim(), pageable);
        } else {
            books = bookRepository.findAll(pageable);
        }

        return books.map(this::mapToResponse);
    }

    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        return mapToResponse(book);
    }

    @Transactional
    public BookResponse createBook(BookCreateRequest request) {
        // Check for duplicate
        if (bookRepository.existsByTitleAndAuthor(request.getTitle(), request.getAuthor())) {
            throw new DuplicateResourceException("Book with same title and author already exists");
        }

        Book book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .category(request.getCategory())
                .isbn(request.getIsbn())
                .publishedDate(request.getPublishedDate())
                .imageUrl(request.getImageUrl())
                .price(request.getPrice())
                .quantity(request.getQuantity())
                .description(request.getDescription())
                .build();

        Book savedBook = bookRepository.save(book);

        // Send WebSocket notification
        sendNotification("BOOK_CREATED", savedBook, "A new book has been added: " + savedBook.getTitle());

        log.info("Book created: {}", savedBook.getId());
        return mapToResponse(savedBook);
    }

    @Transactional
    public BookResponse updateBook(Long id, BookUpdateRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        // Check for duplicate if title or author changed
        if (!book.getTitle().equals(request.getTitle()) || !book.getAuthor().equals(request.getAuthor())) {
            if (bookRepository.existsByTitleAndAuthor(request.getTitle(), request.getAuthor())) {
                throw new DuplicateResourceException("Book with same title and author already exists");
            }
        }

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setCategory(request.getCategory());
        book.setIsbn(request.getIsbn());
        book.setPublishedDate(request.getPublishedDate());
        book.setImageUrl(request.getImageUrl());
        book.setPrice(request.getPrice());
        book.setQuantity(request.getQuantity());
        book.setDescription(request.getDescription());

        Book updatedBook = bookRepository.save(book);

        // Send WebSocket notification
        sendNotification("BOOK_UPDATED", updatedBook, "Book has been updated: " + updatedBook.getTitle());

        log.info("Book updated: {}", updatedBook.getId());
        return mapToResponse(updatedBook);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        String title = book.getTitle();
        bookRepository.delete(book);

        // Send WebSocket notification
        NotificationMessage notification = NotificationMessage.builder()
                .type("BOOK_DELETED")
                .bookId(id)
                .title(title)
                .message("Book has been deleted: " + title)
                .timestamp(LocalDateTime.now())
                .build();

        messagingTemplate.convertAndSend("/topic/notifications", notification);

        log.info("Book deleted: {}", id);
    }

    public BookResponse mapToResponse(Book book) {
        return BookResponse.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .category(book.getCategory())
                .isbn(book.getIsbn())
                .publishedDate(book.getPublishedDate())
                .imageUrl(book.getImageUrl())
                .price(book.getPrice())
                .quantity(book.getQuantity())
                .description(book.getDescription())
                .createdAt(book.getCreatedAt())
                .updatedAt(book.getUpdatedAt())
                .build();
    }

    private void sendNotification(String type, Book book, String message) {
        NotificationMessage notification = NotificationMessage.builder()
                .type(type)
                .bookId(book.getId())
                .title(book.getTitle())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();

        messagingTemplate.convertAndSend("/topic/notifications", notification);
        log.info("WebSocket notification sent: {} for book {}", type, book.getId());
    }
}
