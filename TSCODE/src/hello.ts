// Chandra Solahudin Adhari
import * as readline from "readline" //Digunakan untuk mengimpor module readline dari Node.js.

// Mengimpor stdin dan stdout untuk mengakses terminal
import { stdin as input, stdout as output } from "node:process"

import * as fs from "node:fs" // Mengimpor fs untuk membaca dan menulis file JSON

const rl = readline.createInterface({ input, output }); // Membuat koneksi input dan output terminal

function tanya(pesan: string): Promise<string> {
    return new Promise<string>(selesai => {
        // Menampilkan pertanyaan lalu mengirim jawaban pengguna lewat callback
        rl.question(pesan, jawaban => selesai(jawaban))
    })
}

// struktur data
// struktur data untuk buku
type Buku = {
    id: string  // kode unik buku, contoh: B001
    judul: string  // judul buku
    pengarang: string  // nama pengarang
    tahunTerbit: number  // tahun terbit buku
    stok: number  // jumlah eksemplar buku
    tersedia: boolean  // true jika stok lebih dari 0
}
// struktur data untuk anggota
type Anggota = {
    id: string  // ID unik anggota, contoh: A001
    nama: string  // nama lengkap anggota
    kontak: string  // nomor telepon atau email anggota
}
// struktur data untuk peminjaman
type Peminjaman = {
    id: number  // nomor transaksi
    idAnggota: string  // ID anggota peminjam
    idBuku: string  // kode buku yang dipinjam
    tanggalPinjam: Date  // tanggal buku dipinjam
    tanggalJatuhTempo: Date  // batas tanggal pengembalian
    tanggalKembali: Date | null  // tanggal dikembalikan (null jika belum)
    jumlahPerpanjangan: number  // berapa kali peminjaman diperpanjang
    denda: number  // total denda saat dikembalikan
    status: boolean  // true jika sudah dikembalikan
}
type PeminjamanTersimpan = Omit<Peminjaman, "tanggalPinjam" | "tanggalJatuhTempo" | "tanggalKembali"> & {
    tanggalPinjam: string
    tanggalJatuhTempo: string
    tanggalKembali: string | null
}
type DataTersimpan = {
    buku: Buku[]
    anggota: Anggota[]
    peminjaman: PeminjamanTersimpan[]
    nomorPeminjaman: number
}