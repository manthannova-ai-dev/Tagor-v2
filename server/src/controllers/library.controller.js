const { Book, LibraryTransaction, Student } = require('../models');
const { Op } = require('sequelize');

exports.getBooks = async (req, res) => {
    try {
        const books = await Book.findAll();
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.issueBook = async (req, res) => {
    try {
        const { student_roll_no, book_isbn } = req.body;

        const student = await Student.findOne({ where: { roll_no: student_roll_no } });
        if (!student) return res.status(404).json({ message: 'Student not found' });

        const book = await Book.findOne({ where: { isbn: book_isbn } });
        if (!book) return res.status(404).json({ message: 'Book not found' });
        if (book.status !== 'available') return res.status(400).json({ message: 'Book not available' });

        const transaction = await LibraryTransaction.create({
            student_id: student.id,
            book_id: book.id,
            due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

        book.status = 'issued';
        await book.save();

        res.json({ message: 'Book issued successfully', transaction });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.returnBook = async (req, res) => {
    try {
        const { book_isbn } = req.body;
        const book = await Book.findOne({ where: { isbn: book_isbn } });
        if (!book || book.status === 'available') return res.status(400).json({ message: 'Book is not issued' });

        const transaction = await LibraryTransaction.findOne({
            where: { book_id: book.id, status: 'issued' }
        });

        if (transaction) {
            transaction.return_date = new Date();
            transaction.status = 'returned';
            await transaction.save();
        }

        book.status = 'available';
        await book.save();

        res.json({ message: 'Book returned successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
