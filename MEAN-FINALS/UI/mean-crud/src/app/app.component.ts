import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  desc: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {

  // ── API ──────────────────────────────────────────
  readonly APIUrl = 'http://localhost:5038/api/books/';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.refreshBooks();
  }

  // ── Data ─────────────────────────────────────────
  books: Book[] = [];

  accentColors = ['#4fc3f7','#66bb6a','#ffee58','#f48fb1','#ce93d8','#26c6da','#ff8a65','#a5d6a7'];

  genres = ['Fantasy','Adventure','Mystery','Sci-Fi','Romance','Horror','Biography','Comedy','Other'];

  // ── Add form fields ───────────────────────────────
  newTitle  = '';
  newAuthor = '';
  newGenre  = '';
  newPrice: number | null = null;
  newDesc   = '';

  // ── Edit modal fields ─────────────────────────────
  editModalOpen = false;
  editId        = 0;
  editTitle     = '';
  editAuthor    = '';
  editGenre     = '';
  editPrice: number | null = null;
  editDesc      = '';

  // ── Search ────────────────────────────────────────
  searchQuery = '';

  // ── Toast ─────────────────────────────────────────
  toastMessage = '';
  toastVisible = false;
  private toastTimer: any;

  // ── Computed helpers ──────────────────────────────
  get filteredBooks(): Book[] {
    const q = this.searchQuery.toLowerCase();
    if (!q) return this.books;
    return this.books.filter(b =>
      b.title.toLowerCase().includes(q) ||
      (b.author || '').toLowerCase().includes(q) ||
      (b.genre  || '').toLowerCase().includes(q)
    );
  }

  get totalValue(): string {
    return this.books.reduce((sum, b) => sum + (b.price || 0), 0).toFixed(2);
  }

  getAccent(id: number): string {
    return this.accentColors[id % this.accentColors.length];
  }

  // ── Fetch all books from API ───────────────────────
  refreshBooks(): void {
    this.http.get<Book[]>(this.APIUrl + 'GetBooks').subscribe({
      next: (data) => { this.books = data; },
      error: ()     => { this.showToast('Could not load books from server.'); }
    });
  }

  // ── Add book via API ──────────────────────────────
  addBook(): void {
    if (!this.newTitle.trim()) { this.showToast('Title is required!'); return; }

    const formData = new FormData();
    formData.append('title',       this.newTitle.trim());
    formData.append('author',      this.newAuthor.trim());
    formData.append('genre',       this.newGenre);
    formData.append('price',       (this.newPrice ?? 0).toString());
    formData.append('description', this.newDesc.trim());

    this.http.post(this.APIUrl + 'AddBook', formData).subscribe({
      next: () => {
        this.newTitle = ''; this.newAuthor = ''; this.newGenre = '';
        this.newPrice = null; this.newDesc = '';
        this.refreshBooks();
        this.showToast('Book added to the vault!');
      },
      error: () => { this.showToast('Failed to add book.'); }
    });
  }

  // ── Delete book via API ────────────────────────────
  deleteBook(id: number): void {
    this.http.delete(this.APIUrl + 'DeleteBook?id=' + id).subscribe({
      next: () => {
        this.refreshBooks();
        this.showToast('Book deleted!');
      },
      error: () => { this.showToast('Failed to delete book.'); }
    });
  }

  // ── Open edit modal ────────────────────────────────
  openEdit(id: number): void {
    const b = this.books.find(b => b.id === id);
    if (!b) return;
    this.editId     = b.id;
    this.editTitle  = b.title;
    this.editAuthor = b.author;
    this.editGenre  = b.genre;
    this.editPrice  = b.price;
    this.editDesc   = b.desc;
    this.editModalOpen = true;
  }

  closeEdit(): void { this.editModalOpen = false; }

  // ── Save edit via API ──────────────────────────────
  saveEdit(): void {
    if (!this.editTitle.trim()) { this.showToast('Title is required!'); return; }

    const formData = new FormData();
    formData.append('id',          this.editId.toString());
    formData.append('title',       this.editTitle.trim());
    formData.append('author',      this.editAuthor.trim());
    formData.append('genre',       this.editGenre);
    formData.append('price',       (this.editPrice ?? 0).toString());
    formData.append('description', this.editDesc.trim());

    this.http.put(this.APIUrl + 'UpdateBook', formData).subscribe({
      next: () => {
        this.closeEdit();
        this.refreshBooks();
        this.showToast('Book updated!');
      },
      error: () => { this.showToast('Failed to update book.'); }
    });
  }

  // ── Toast ──────────────────────────────────────────
  showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastVisible = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastVisible = false, 2200);
  }
}
