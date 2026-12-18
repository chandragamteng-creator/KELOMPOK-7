// Chandra Solahudin Adhari
import * as readline from "readline" //Digunakan untuk mengimpor module readline dari Node.js.

// Mengimpor stdin dan stdout untuk mengakses terminal
import { stdin as input, stdout as output } from "node:process"

import * as fs from "node:fs" // Mengimpor fs untuk membaca dan menulis file JSON

const rl = readline.createInterface({ input, output }) // Membuat koneksi input dan output terminal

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

// Menyimpan data awal buku (seed) menggunakan array of object
const daftarBuku: Buku[] = [
    { id: "B001", judul: "Laskar Pelangi", pengarang: "Andrea Hirata", tahunTerbit: 2005, stok: 3, tersedia: true },
    { id: "B002", judul: "Bumi", pengarang: "Tere Liye", tahunTerbit: 2014, stok: 2, tersedia: true },
    { id: "B003", judul: "Negeri 5 Menara", pengarang: "Ahmad Fuadi", tahunTerbit: 2009, stok: 4, tersedia: true },
    { id: "B004", judul: "Dilan 1990", pengarang: "Pidi Baiq", tahunTerbit: 2014, stok: 0, tersedia: false },
    { id: "B005", judul: "Filosofi Teras", pengarang: "Henry Manampiring", tahunTerbit: 2018, stok: 5, tersedia: true },
    { id: "B006", judul: "Sapiens", pengarang: "Yuval Noah Harari", tahunTerbit: 2011, stok: 1, tersedia: true }
]

// Menyimpan data awal anggota (seed)
const daftarAnggota: Anggota[] = [
    { id: "A001", nama: "Budi Santoso", kontak: "081234567890" },
    { id: "A002", nama: "Siti Aminah", kontak: "082345678901" },
    { id: "A003", nama: "Andi Wijaya", kontak: "andi@email.com" }
]

// Menyimpan seluruh transaksi peminjaman
const hariIni: Date = new Date()

const daftarPeminjaman: Peminjaman[] = [
    // 1. Peminjaman aktif, masih dalam batas waktu
    {
        id: 1,
        idAnggota: "A001",
        idBuku: "B001",
        tanggalPinjam: tambahHari(hariIni, -3),
        tanggalJatuhTempo: tambahHari(hariIni, 4),
        tanggalKembali: null,
        jumlahPerpanjangan: 0,
        denda: 0,
        status: false
    },
    // 2. Peminjaman aktif dan sudah terlambat 3 hari (untuk uji denda)
    {
        id: 2,
        idAnggota: "A002",
        idBuku: "B004",
        tanggalPinjam: tambahHari(hariIni, -10),
        tanggalJatuhTempo: tambahHari(hariIni, -3),
        tanggalKembali: null,
        jumlahPerpanjangan: 0,
        denda: 0,
        status: false
    },
    // 3. Peminjaman aktif yang sudah diperpanjang 1x (untuk uji perpanjangan)
    {
        id: 3,
        idAnggota: "A003",
        idBuku: "B003",
        tanggalPinjam: tambahHari(hariIni, -5),
        tanggalJatuhTempo: tambahHari(hariIni, 9),
        tanggalKembali: null,
        jumlahPerpanjangan: 1,
        denda: 0,
        status: false
    },
    // 4. Peminjaman yang sudah dikembalikan terlambat 3 hari (untuk riwayat)
    {
        id: 4,
        idAnggota: "A001",
        idBuku: "B002",
        tanggalPinjam: tambahHari(hariIni, -20),
        tanggalJatuhTempo: tambahHari(hariIni, -13),
        tanggalKembali: tambahHari(hariIni, -10),
        jumlahPerpanjangan: 0,
        denda: 15000,
        status: true
    }
]

// Menyimpan nomor transaksi berikutnya (lanjut setelah 4 data seed)
let nomorPeminjaman: number = 5

// Menyimpan nilai tetap aplikasi (tidak berubah sehingga memakai const)
const FILE_DATA: string = "data.json"
const DENDA_PER_HARI: number = 5000
const MAKS_PERPANJANGAN: number = 2
const MS_PER_HARI: number = 1000 * 60 * 60 * 24

// Chandra Solahudin Adhari
// Validasi: fungsi tanggal
// Fungsi untuk mengubah tanggal menjadi format Indonesia (parameter + return string)
function formatTanggal(tanggal: Date): string {
    return tanggal.toLocaleDateString("id-ID")
}

// Fungsi untuk menambah hari pada tanggal tanpa mengubah tanggal asli
function tambahHari(tanggal: Date, jumlahHari: number): Date {
    const hasil: Date = new Date(tanggal)
    hasil.setDate(hasil.getDate() + jumlahHari)
    return hasil
}

// Fungsi untuk mengubah teks DD-MM-YYYY menjadi tanggal (null jika format salah)
function parseTanggal(teks: string): Date | null {
    // Memeriksa format dengan ekspresi reguler
    const cocok: RegExpMatchArray | null = teks.match(/^(\d{2})-(\d{2})-(\d{4})$/)
    if (cocok === null) {
        return null
    }

     // Mengambil hari, bulan, dan tahun dari teks
    const hari: number = Number(cocok[1])
    const bulan: number = Number(cocok[2])
    const tahun: number = Number(cocok[3])

    // Membuat tanggal lalu memastikan tidak berubah (misal 31-02 ditolak)
    const tanggal: Date = new Date(tahun, bulan - 1, hari)
    const valid: boolean =
        tanggal.getFullYear() === tahun && tanggal.getMonth() === bulan - 1 && tanggal.getDate() === hari

    return valid ? tanggal : null
}

// Chandra Solahudin Adhari
// Validasi: input teks
// Fungsi untuk membaca teks yang wajib diisi (diulang sampai tidak kosong)
async function bacaTeks(pesan: string): Promise<string> {
    // Perulangan while berjalan sampai pengguna mengisi teks
    while (true) {
        const teks: string = (await tanya(pesan)).trim()

        // Memeriksa apakah input kosong
        if (teks === "") {
            console.log("Input tidak boleh kosong. Silakan coba lagi.")
        } else {
            return teks
        }
    }
}

// Fungsi untuk membaca teks opsional: jika dikosongkan maka nilai lama dipertahankan
async function bacaTeksOpsional(pesan: string, nilaiLama: string): Promise<string> {
    const teks: string = (await tanya(pesan)).trim()
    return teks === "" ? nilaiLama : teks
}

// Chandra Solahudin Adhari
// Validasi: input angka
// Fungsi untuk membaca angka bulat yang valid dalam rentang minimal dan maksimal
async function bacaAngka(pesan: string, minimal: number = 0, maksimal: number = Number.MAX_SAFE_INTEGER): Promise<number> {
    while (true) {
        const teks: string = (await tanya(pesan)).trim()
        const angka: number = Number(teks)

        // Validasi bertingkat: kosong, bukan angka, bukan bulat, di bawah minimal, di atas maksimal
        if (teks === "") {
            console.log("Input tidak boleh kosong. Silakan coba lagi.")
        } else if (Number.isNaN(angka) || !Number.isInteger(angka)) {
            console.log("Input harus berupa angka bulat yang valid.")
        } else if (angka < minimal) {
            console.log(`Angka tidak boleh kurang dari ${minimal}.`)
        } else if (angka > maksimal) {
            console.log(`Angka tidak boleh lebih dari ${maksimal}.`)
        } else {
            return angka
        }
    }
}

// Fungsi untuk membaca angka opsional: jika dikosongkan maka nilai lama dipertahankan
async function bacaAngkaOpsional(pesan: string, nilaiLama: number, minimal: number = 0, maksimal: number = Number.MAX_SAFE_INTEGER): Promise<number> {
    while (true) {
        const teks: string = (await tanya(pesan)).trim()

        // Jika kosong, nilai lama dipertahankan
        if (teks === "") {
            return nilaiLama
        }

        const angka: number = Number(teks)

        // Validasi angka bulat dan rentang nilai
        if (Number.isNaN(angka) || !Number.isInteger(angka) || angka < minimal || angka > maksimal) {
            console.log(`Input harus berupa angka bulat antara ${minimal} dan ${maksimal}.`)
        } else {
            return angka
        }
    }
}

// Chandra Solahudin Adhari
// Validasi: input tanggal dan konfirmasi
// Fungsi untuk membaca tanggal format DD-MM-YYYY (kosong berarti hari ini)
async function bacaTanggalOpsional(pesan: string): Promise<Date> {
    while (true) {
        const teks: string = (await tanya(pesan)).trim()

        // Jika kosong, memakai tanggal hari ini
        if (teks === "") {
            return new Date()
        }

        // Memvalidasi format tanggal
        const tanggal: Date | null = parseTanggal(teks)
        if (tanggal !== null) {
            return tanggal
        }
        console.log("Format tanggal salah atau tanggal tidak ada. Gunakan DD-MM-YYYY.")
    }
}

// Fungsi untuk meminta konfirmasi Y/N (diulang sampai jawaban valid)
async function bacaKonfirmasi(pesan: string): Promise<boolean> {
    while (true) {
        const jawaban: string = (await tanya(pesan)).trim().toLowerCase()

        if (jawaban === "y") {
            return true
        } else if (jawaban === "n") {
            return false
        } else {
            console.log("Jawaban tidak valid. Ketik Y atau N.")
        }
    }
}

// Chandra Solahudin Adhari
// Validasi: input ID unik dan filter
// Fungsi untuk membaca ID baru yang belum terdaftar (cek duplikasi)
async function bacaIdUnik(pesan: string, sudahAda: (id: string) => boolean): Promise<string> {
    let idBaru: string = "";
    let idValid: boolean = false;

    // Perulangan do...while berjalan sampai ID belum dipakai
    do {
        idBaru = (await bacaTeks(pesan)).toUpperCase();

        if (sudahAda(idBaru)) {
            console.log(`ID ${idBaru} sudah terdaftar. Gunakan ID lain.`);
        } else {
            idValid = true;
        }
    } while (!idValid);

    return idBaru;
}

// Fungsi untuk membaca filter tambahan pencarian (1 = semua, 2 dan 3 = filter)
async function bacaFilter(label2: string, label3: string): Promise<number> {
    // Menampilkan pilihan filter
    console.log("\nFilter tambahan:");
    console.log("1. Semua");
    console.log(`2. ${label2}`);
    console.log(`3. ${label3}`);
    const pilihan: string = (await tanya("Pilih filter (1-3): ")).trim();

    // Menentukan filter menggunakan switch
    let filter: number = 1;

    switch (pilihan) {
        case "1":
            filter = 1;
            break;

        case "2":
            filter = 2;
            break;

        case "3":
            filter = 3;
            break;

        default:
            console.log("Pilihan filter tidak valid, memakai filter Semua.");
            break;
    }

    return filter;
}

// Chandra Solahudin Adhari
// Create buku
// Fungsi untuk menambah buku baru dengan validasi input
async function tambahBuku(): Promise<void> {
    console.log("\n========== TAMBAH BUKU ==========");

    // Meminta data buku dengan validasi
    const id: string = await bacaIdUnik("Kode buku unik (contoh B007): ", kode => cariBukuById(kode) !== undefined);
    const judul: string = await bacaTeks("Judul buku    : ");
    const pengarang: string = await bacaTeks("Pengarang     : ");
    const tahunTerbit: number = await bacaAngka("Tahun terbit  : ", 1000, new Date().getFullYear());
    const stok: number = await bacaAngka("Jumlah stok   : ", 0);

    // Membuat objek buku baru
    const bukuBaru: Buku = { id, judul, pengarang, tahunTerbit, stok, tersedia: stok > 0 };

    // Menyimpan buku baru ke dalam array menggunakan push
    daftarBuku.push(bukuBaru);
    simpanData();

    console.log("\nBuku berhasil ditambahkan.");
    cetakBuku(bukuBaru);
}

// Chandra Solahudin Adhari
// Create anggota
// Fungsi untuk menambah anggota baru dengan validasi input
async function tambahAnggota(): Promise<void> {
    console.log("\n========== TAMBAH ANGGOTA ==========");

    // Meminta data anggota dengan validasi
    const id: string = await bacaIdUnik("ID anggota unik (contoh A004): ", kode => cariAnggotaById(kode) !== undefined);
    const nama: string = await bacaTeks("Nama lengkap  : ");
    const kontak: string = await bacaTeks("Kontak (HP/email): ");

    // Membuat dan menyimpan anggota baru menggunakan push
    const anggotaBaru: Anggota = { id, nama, kontak };
    daftarAnggota.push(anggotaBaru);
    simpanData();

    console.log("\nAnggota berhasil ditambahkan.");
    cetakAnggota(anggotaBaru);
}

// Chandra Solahudin Adhari
// Create peminjaman
// Fungsi untuk mencatat peminjaman baru
async function pinjamBuku(): Promise<void> {
    console.log("\n========== CATAT PEMINJAMAN BARU ==========");

    // Meminta ID anggota dan kode buku
    const idAnggota: string = await bacaTeks("ID anggota peminjam: ");
    const idBuku: string = await bacaTeks("Kode buku         : ");

    // Mencari anggota dan buku
    const anggota: Anggota | undefined = cariAnggotaById(idAnggota);
    const buku: Buku | undefined = cariBukuById(idBuku);

    // Nested IF tingkat pertama: memeriksa keberadaan anggota
    if (anggota !== undefined) {

        // Nested IF tingkat kedua: memeriksa keberadaan buku
        if (buku !== undefined) {

            // Nested IF tingkat ketiga: memeriksa stok buku
            if (buku.stok > 0) {

                // Meminta tanggal pinjam (kosong = hari ini) dan memvalidasi formatnya
                const tanggalPinjam: Date = await bacaTanggalOpsional("Tanggal pinjam DD-MM-YYYY (Enter = hari ini): ");

                // Menampilkan pilihan durasi
                console.log("\nPilihan Durasi Peminjaman:");
                console.log("1. 3 Hari");
                console.log("2. 7 Hari");
                console.log("3. 14 Hari");
                const pilihanDurasi: string = (await tanya("Pilih durasi (1-3): ")).trim();

                // Menentukan lama peminjaman menggunakan switch
                let durasiHari: number = 0;

                switch (pilihanDurasi) {
                    case "1":
                        durasiHari = 3;
                        break;

                    case "2":
                        durasiHari = 7;
                        break;

                    case "3":
                        durasiHari = 14;
                        break;

                    default:
                        console.log("Pilihan durasi tidak valid.");
                        break;
                }

                // Memastikan durasi valid sebelum transaksi dibuat
                if (durasiHari > 0) {
                    // Membuat data transaksi peminjaman
                    const transaksi: Peminjaman = {
                        id: nomorPeminjaman,
                        idAnggota: anggota.id,
                        idBuku: buku.id,
                        tanggalPinjam: tanggalPinjam,
                        tanggalJatuhTempo: tambahHari(tanggalPinjam, durasiHari),
                        tanggalKembali: null,
                        jumlahPerpanjangan: 0,
                        denda: 0,
                        status: false
                    };

                    // Menyimpan transaksi menggunakan push
                    daftarPeminjaman.push(transaksi);

                    // Mengurangi stok buku menggunakan compound operator -=
                    buku.stok -= 1;
                    perbaruiStatusTersedia(buku);

                    // Menambah nomor transaksi menggunakan compound operator +=
                    nomorPeminjaman += 1;
                    simpanData();

                    console.log("\n===== PEMINJAMAN BERHASIL DICATAT =====");
                    cetakPeminjaman(transaksi);
                } else {
                    console.log("Peminjaman dibatalkan karena durasi tidak valid.");
                }

            } else {
                console.log("Maaf, stok buku sedang habis.");
            }

        } else {
            console.log("Buku dengan kode tersebut tidak ditemukan.");
        }

    } else {
        console.log("Anggota dengan ID tersebut tidak ditemukan.");
    }
}

// Chandra Solahudin Adhari
// Menu utama: submenu
// Submenu Tambah (Create)
async function menuTambah(): Promise<void> {
    console.log("\n--- TAMBAH DATA ---");
    console.log("1. Tambah Buku");
    console.log("2. Tambah Anggota");
    console.log("3. Catat Peminjaman Baru");
    const pilihan: string = (await tanya("Pilih (1-3): ")).trim();

    switch (pilihan) {
        case "1":
            await tambahBuku();
            break;

        case "2":
            await tambahAnggota();
            break;

        case "3":
            await pinjamBuku();
            break;

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// Submenu Lihat (Read)
async function menuLihat(): Promise<void> {
    console.log("\n--- LIHAT DATA ---");
    console.log("1. Semua Buku");
    console.log("2. Semua Anggota");
    console.log("3. Semua Peminjaman");
    console.log("4. Peminjaman Aktif");
    console.log("5. Detail Satu Data (berdasarkan kode/ID)");
    const pilihan: string = (await tanya("Pilih (1-5): ")).trim();

    switch (pilihan) {
        case "1":
            tampilSemuaBuku();
            break;

        case "2":
            tampilSemuaAnggota();
            break;

        case "3":
            tampilTabelPeminjaman(daftarPeminjaman, "SEMUA PEMINJAMAN", "Belum ada transaksi peminjaman.");
            break;

        case "4":
            // Menyaring hanya transaksi yang belum dikembalikan
            tampilTabelPeminjaman(
                daftarPeminjaman.filter(data => !data.status),
                "PEMINJAMAN AKTIF",
                "Tidak ada peminjaman aktif."
            );
            break;

        case "5":
            await tampilDetail();
            break;

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// Submenu Ubah (Update)
async function menuUbah(): Promise<void> {
    console.log("\n--- UBAH DATA ---");
    console.log("1. Ubah Data Buku");
    console.log("2. Ubah Data Anggota");
    console.log("3. Proses Pengembalian Buku");
    console.log("4. Perpanjang Peminjaman");
    const pilihan: string = (await tanya("Pilih (1-4): ")).trim();

    switch (pilihan) {
        case "1":
            await ubahBuku();
            break;

        case "2":
            await ubahAnggota();
            break;

        case "3":
            await kembalikanBuku();
            break;

        case "4":
            await perpanjangPeminjaman();
            break;

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// Submenu Hapus (Delete)
async function menuHapus(): Promise<void> {
    console.log("\n--- HAPUS DATA ---");
    console.log("1. Hapus Buku");
    console.log("2. Hapus Anggota");
    const pilihan: string = (await tanya("Pilih (1-2): ")).trim();

    switch (pilihan) {
        case "1":
            await hapusBuku();
            break;

        case "2":
            await hapusAnggota();
            break;

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// Submenu Cari (Search)
async function menuCari(): Promise<void> {
    console.log("\n--- CARI DATA ---");
    console.log("1. Cari Buku berdasarkan Judul");
    console.log("2. Cari Buku berdasarkan Pengarang");
    console.log("3. Cari Buku berdasarkan Kode");
    console.log("4. Cari Anggota berdasarkan Nama");
    console.log("5. Cari Riwayat Peminjaman (per anggota / per buku)");
    const pilihan: string = (await tanya("Pilih (1-5): ")).trim();

    switch (pilihan) {
        case "1":
            await cariBuku("judul");
            break;

        case "2":
            await cariBuku("pengarang");
            break;

        case "3":
            await cariBuku("kode");
            break;

        case "4":
            await cariAnggota();
            break;

        case "5":
            await cariRiwayat();
            break;

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

/ Chandra Solahudin Adhari
// Menu utama
// Fungsi utama program
async function main(): Promise<void> {

    // Memuat data dari file saat aplikasi mulai
    muatData();

    // Menyimpan kondisi program agar menu terus berjalan
    let programBerjalan: boolean = true;

    // Melakukan perulangan selama program aktif
    while (programBerjalan) {

        // Menampilkan menu utama
        console.log("\n==========================================");
        console.log("  PEMINJAMAN BUKU PERPUSTAKAAN");
        console.log("  Modern Information Technology");
        console.log("==========================================");
        console.log("1. Tambah Data");
        console.log("2. Lihat Data");
        console.log("3. Ubah Data");
        console.log("4. Hapus Data");
        console.log("5. Cari Data");
        console.log("6. Keluar");

        // Menerima pilihan menu dari pengguna
        const pilihan: string = (await tanya("\nMasukkan pilihan (1-6): ")).trim();

        // Validasi pilihan menu menggunakan operator logika dan perbandingan
        if (pilihan === "" || !Number.isInteger(Number(pilihan)) || !(Number(pilihan) >= 1 && Number(pilihan) <= 6)) {
            console.log("Pilihan tidak valid. Silakan coba lagi.");

        } else {

            // Menentukan fitur yang dijalankan menggunakan switch
            switch (pilihan) {

                case "1":
                    await menuTambah();
                    break;

                case "2":
                    await menuLihat();
                    break;

                case "3":
                    await menuUbah();
                    break;

                case "4":
                    await menuHapus();
                    break;

                case "5":
                    await menuCari();
                    break;

                case "6":
                    // Menyimpan data lalu menghentikan perulangan program
                    simpanData();
                    programBerjalan = false;
                    console.log("\nData tersimpan. Terima kasih telah menggunakan aplikasi.");
                    break;

                default:
                    // Menangani pilihan yang tidak tersedia
                    console.log("Menu tidak ditemukan.");
                    break;
            }
        }
    }

    // Menutup koneksi terminal setelah program selesai
    rl.close();
}

// Chandra Solahudin Adhari
// Menu utama: menjalankan program
// Menjalankan fungsi utama dan menangani kesalahan tak terduga
main().catch((error: unknown) => {
    console.error("Terjadi kesalahan:", error);
    rl.close();
});