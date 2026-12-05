// ==========================================================
// BAGIAN 3: PENYIMPANAN DATA (FILE JSON)
// ==========================================================
// Muhammad Rafi Dhiyaul Haq
// Fungsi untuk menyimpan data ke dalam file JSON 
function simpanData(): void {}
    // Menyusun seluruh data dalam satu objek
     const data: DataTersimpan = {
            buku: daftarBuku,
            anggota: daftarAnggota,
            peminjaman: daftarPeminjaman,
            pengembalian: daftarPengembalian,
        };