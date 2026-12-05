import * as readline from "readline";
const r1 = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let InputPilih: string, Pilih: number;

r1.question("Masukkan angka: ", (InputPilih: string) => {
  Pilih = Number(InputPilih);
  switch (Pilih) {
    case 1:
      console.log("Anda memasukkan angka 1");
      break;
    case 2:
      console.log("Anda memasukkan angka 2");
      break;
    case 3:
      console.log("Anda memasukkan angka 3");
      break;
    case 4:
      console.log("Anda memasukkan angka 4");
      break;
    default:
      console.log("Angka yang Anda masukkan salah!");
      break;
  }
  r1.close();
});


// ==========================================================
// PEMINJAMAN BUKU PERPUSTAKAAN DENGAN MODERN INFORMATION TECHNOLOGY
// UJIAN AKHIR SEMESTER PEMROGRAMAN DASAR - APLIKASI CONSOLE TYPESCRIPT
// Kelompok 7 - Kelas T1H
// Fitur: Create, Read, Update, Delete, dan Search untuk data Buku,
// Anggota, dan Peminjaman, serta penyimpanan data ke file JSON.
// ==========================================================

// ==========================================================
// BAGIAN 1: IMPOR, TIPE DATA, DAN DATA AWAL (SEED)
// ==========================================================

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Mengimpor readline untuk menerima input dari pengguna melalui terminal
import * as readline from "node:readline/promises";

// Mengimpor stdin dan stdout untuk mengakses terminal
import { stdin as input, stdout as output } from "node:process";

// Mengimpor fs untuk membaca dan menulis file JSON
import * as fs from "node:fs";

// Membuat koneksi input dan output terminal
const rl = readline.createInterface({ input, output });

// Menentukan tipe data entitas Buku (string, number, boolean)
type Buku = {
    id: string;          // kode unik buku, contoh: B001
    judul: string;       // judul buku
    pengarang: string;   // nama pengarang
    tahunTerbit: number; // tahun terbit buku
    stok: number;        // jumlah eksemplar buku
    tersedia: boolean;   // true jika stok lebih dari 0
};

// Menentukan tipe data entitas Anggota
type Anggota = {
    id: string;          // ID unik anggota, contoh: A001
    nama: string;        // nama lengkap anggota
    kontak: string;      // nomor telepon atau email anggota
};

// Menentukan tipe data entitas Peminjaman
type Peminjaman = {
    id: number;                      // nomor transaksi
    idAnggota: string;               // ID anggota peminjam
    idBuku: string;                  // kode buku yang dipinjam
    tanggalPinjam: Date;             // tanggal buku dipinjam
    tanggalJatuhTempo: Date;         // batas tanggal pengembalian
    tanggalKembali: Date | null;     // tanggal dikembalikan (null jika belum)
    jumlahPerpanjangan: number;      // berapa kali peminjaman diperpanjang
    denda: number;                   // total denda saat dikembalikan
    status: boolean;                 // true jika sudah dikembalikan
};

// Menentukan bentuk data peminjaman di file JSON (tanggal disimpan sebagai teks)
type PeminjamanTersimpan = Omit<Peminjaman, "tanggalPinjam" | "tanggalJatuhTempo" | "tanggalKembali"> & {
    tanggalPinjam: string;
    tanggalJatuhTempo: string;
    tanggalKembali: string | null;
};

// Menentukan bentuk seluruh isi file JSON
type DataTersimpan = {
    buku: Buku[];
    anggota: Anggota[];
    peminjaman: PeminjamanTersimpan[];
    nomorPeminjaman: number;
};

// Menyimpan data awal buku (seed) menggunakan array of object
const daftarBuku: Buku[] = [
    { id: "B001", judul: "Laskar Pelangi", pengarang: "Andrea Hirata", tahunTerbit: 2005, stok: 3, tersedia: true },
    { id: "B002", judul: "Bumi", pengarang: "Tere Liye", tahunTerbit: 2014, stok: 2, tersedia: true },
    { id: "B003", judul: "Negeri 5 Menara", pengarang: "Ahmad Fuadi", tahunTerbit: 2009, stok: 4, tersedia: true },
    { id: "B004", judul: "Dilan 1990", pengarang: "Pidi Baiq", tahunTerbit: 2014, stok: 0, tersedia: false },
    { id: "B005", judul: "Filosofi Teras", pengarang: "Henry Manampiring", tahunTerbit: 2018, stok: 5, tersedia: true },
    { id: "B006", judul: "Sapiens", pengarang: "Yuval Noah Harari", tahunTerbit: 2011, stok: 1, tersedia: true }
];

// Menyimpan data awal anggota (seed)
const daftarAnggota: Anggota[] = [
    { id: "A001", nama: "Budi Santoso", kontak: "081234567890" },
    { id: "A002", nama: "Siti Aminah", kontak: "082345678901" },
    { id: "A003", nama: "Andi Wijaya", kontak: "andi@email.com" }
];

// Menyimpan seluruh transaksi peminjaman
const daftarPeminjaman: Peminjaman[] = [];

// Menyimpan nomor transaksi berikutnya (nilainya berubah sehingga memakai let)
let nomorPeminjaman: number = 1;

// Menyimpan nilai tetap aplikasi (tidak berubah sehingga memakai const)
const FILE_DATA: string = "data.json";
const DENDA_PER_HARI: number = 5000;
const MAKS_PERPANJANGAN: number = 2;
const MS_PER_HARI: number = 1000 * 60 * 60 * 24;

// ==========================================================
// BAGIAN 2: FUNGSI BANTU (PENCARIAN, TANGGAL, DAN HITUNGAN)
// ==========================================================

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mengubah tanggal menjadi format Indonesia (parameter + return string)
function formatTanggal(tanggal: Date): string {
    return tanggal.toLocaleDateString("id-ID");
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk menyesuaikan status tersedia berdasarkan stok (parameter + void)
function perbaruiStatusTersedia(buku: Buku): void {
    // Buku dianggap tersedia jika stok lebih dari 0
    buku.tersedia = buku.stok > 0;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mencari buku berdasarkan kode (find)
function cariBukuById(id: string): Buku | undefined {
    // Kode dibersihkan dan diubah ke huruf besar agar tidak sensitif huruf
    const idBersih: string = id.trim().toUpperCase();
    return daftarBuku.find(buku => buku.id === idBersih);
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mencari anggota berdasarkan ID (find)
function cariAnggotaById(id: string): Anggota | undefined {
    const idBersih: string = id.trim().toUpperCase();
    return daftarAnggota.find(anggota => anggota.id === idBersih);
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mengambil nama anggota dari ID (menangani data yang sudah dihapus)
function namaAnggotaDari(id: string): string {
    const anggota: Anggota | undefined = cariAnggotaById(id);
    return anggota !== undefined ? anggota.nama : "(data anggota sudah dihapus)";
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mengambil judul buku dari kode (menangani data yang sudah dihapus)
function judulBukuDari(id: string): string {
    const buku: Buku | undefined = cariBukuById(id);
    return buku !== undefined ? buku.judul : "(data buku sudah dihapus)";
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk menghitung jumlah peminjaman aktif milik satu anggota (return number)
function hitungPinjamanAktif(idAnggota: string): number {
    // Menyaring peminjaman anggota yang belum dikembalikan
    return daftarPeminjaman.filter(data => data.idAnggota === idAnggota && !data.status).length;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk menambah hari pada tanggal tanpa mengubah tanggal asli
function tambahHari(tanggal: Date, jumlahHari: number): Date {
    const hasil: Date = new Date(tanggal);
    hasil.setDate(hasil.getDate() + jumlahHari);
    return hasil;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk menghitung hari keterlambatan (return number)
function hitungHariTerlambat(jatuhTempo: Date, sekarang: Date): number {
    // Menyalin tanggal agar objek asli tidak berubah
    const tanggalJatuhTempo: Date = new Date(jatuhTempo);
    const tanggalSekarang: Date = new Date(sekarang);

    // Menghilangkan informasi jam agar perhitungan hanya berdasarkan tanggal
    tanggalJatuhTempo.setHours(0, 0, 0, 0);
    tanggalSekarang.setHours(0, 0, 0, 0);

    // Menghitung selisih dalam milidetik
    let selisih: number = tanggalSekarang.getTime() - tanggalJatuhTempo.getTime();

    // Mengubah milidetik menjadi hari menggunakan compound operator /=
    selisih /= MS_PER_HARI;

    // Keterlambatan tidak boleh negatif
    return Math.max(0, Math.round(selisih));
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk menghitung denda = selisih hari x tarif (return number)
function hitungDenda(hariTerlambat: number): number {
    return hariTerlambat * DENDA_PER_HARI;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mengubah jumlah hari menjadi teks "minggu dan hari" (return string)
function formatKeterlambatan(hari: number): string {
    // Jika tidak terlambat, kembalikan teks tepat waktu
    if (hari === 0) {
        return "Tepat waktu";
    }

    // Menghitung minggu penuh (operator /) dan sisa hari (operator modulus %)
    const minggu: number = Math.floor(hari / 7);
    const sisaHari: number = hari % 7;

    return `Terlambat ${hari} hari (${minggu} minggu ${sisaHari} hari)`;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk mengubah teks DD-MM-YYYY menjadi tanggal (null jika format salah)
function parseTanggal(teks: string): Date | null {
    // Memeriksa format dengan ekspresi reguler
    const cocok: RegExpMatchArray | null = teks.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (cocok === null) {
        return null;
    }

    // Mengambil hari, bulan, dan tahun dari teks
    const hari: number = Number(cocok[1]);
    const bulan: number = Number(cocok[2]);
    const tahun: number = Number(cocok[3]);

    // Membuat tanggal lalu memastikan tidak berubah (misal 31-02 ditolak)
    const tanggal: Date = new Date(tahun, bulan - 1, hari);
    const valid: boolean =
        tanggal.getFullYear() === tahun && tanggal.getMonth() === bulan - 1 && tanggal.getDate() === hari;

    return valid ? tanggal : null;
}

// ==========================================================
// BAGIAN 3: PENYIMPANAN DATA (FILE JSON)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk menyimpan seluruh data ke file JSON
function simpanData(): void {
    // Menyusun seluruh data dalam satu objek
    const data: DataTersimpan = {
        buku: daftarBuku,
        anggota: daftarAnggota,
        peminjaman: daftarPeminjaman as unknown as PeminjamanTersimpan[],
        nomorPeminjaman: nomorPeminjaman
    };

    // Menulis file dan menangani kemungkinan error
    try {
        fs.writeFileSync(FILE_DATA, JSON.stringify(data, null, 2), "utf-8");
    } catch (error: unknown) {
        console.log("Peringatan: data gagal disimpan ke file.");
    }
}

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk memuat data dari file JSON saat aplikasi mulai
function muatData(): void {
    // Jika file belum ada, aplikasi memakai data awal
    if (!fs.existsSync(FILE_DATA)) {
        console.log("File data belum ada. Memakai data awal.");
        return;
    }

    try {
        // Membaca dan mengubah isi file menjadi objek
        const isi: string = fs.readFileSync(FILE_DATA, "utf-8");
        const data = JSON.parse(isi) as DataTersimpan;

        // Memastikan format file sesuai sebelum data dipakai
        if (!Array.isArray(data.buku) || !Array.isArray(data.anggota) || !Array.isArray(data.peminjaman)) {
            throw new Error("Format file data tidak sesuai.");
        }

        // Mengubah teks tanggal pada peminjaman kembali menjadi objek Date
        const peminjamanPulih: Peminjaman[] = data.peminjaman.map(p => ({
            ...p,
            tanggalPinjam: new Date(p.tanggalPinjam),
            tanggalJatuhTempo: new Date(p.tanggalJatuhTempo),
            tanggalKembali: p.tanggalKembali !== null ? new Date(p.tanggalKembali) : null
        }));

        // Mengganti isi array lama dengan data dari file
        daftarBuku.splice(0, daftarBuku.length, ...data.buku);
        daftarAnggota.splice(0, daftarAnggota.length, ...data.anggota);
        daftarPeminjaman.splice(0, daftarPeminjaman.length, ...peminjamanPulih);
        nomorPeminjaman = data.nomorPeminjaman;

        console.log("Data berhasil dimuat dari file.");
    } catch (error: unknown) {
        console.log("Gagal memuat file data. Memakai data awal.");
    }
}

// ==========================================================
// BAGIAN 4: FUNGSI TAMPILAN (CETAK DATA)
// ==========================================================

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk mencetak satu buku secara lengkap
function cetakBuku(buku: Buku): void {
    console.log("--------------------------------");
    console.log(`Kode Buku   : ${buku.id}`);
    console.log(`Judul       : ${buku.judul}`);
    console.log(`Pengarang   : ${buku.pengarang}`);
    console.log(`Tahun Terbit: ${buku.tahunTerbit}`);
    console.log(`Stok        : ${buku.stok}`);
    console.log(`Status      : ${buku.tersedia ? "Tersedia" : "Tidak tersedia"}`);
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk mencetak satu anggota secara lengkap
function cetakAnggota(anggota: Anggota): void {
    console.log("--------------------------------");
    console.log(`ID Anggota  : ${anggota.id}`);
    console.log(`Nama        : ${anggota.nama}`);
    console.log(`Kontak      : ${anggota.kontak}`);
    console.log(`Pinjaman aktif: ${hitungPinjamanAktif(anggota.id)} buku`);
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk mencetak satu transaksi peminjaman secara lengkap
function cetakPeminjaman(data: Peminjaman): void {
    console.log("--------------------------------");
    console.log(`ID Transaksi  : ${data.id}`);
    console.log(`Anggota       : ${data.idAnggota} - ${namaAnggotaDari(data.idAnggota)}`);
    console.log(`Buku          : ${data.idBuku} - ${judulBukuDari(data.idBuku)}`);
    console.log(`Tanggal Pinjam: ${formatTanggal(data.tanggalPinjam)}`);
    console.log(`Jatuh Tempo   : ${formatTanggal(data.tanggalJatuhTempo)}`);
    console.log(`Perpanjangan  : ${data.jumlahPerpanjangan}x`);

    // Menampilkan informasi sesuai status pengembalian
    if (data.status && data.tanggalKembali !== null) {
        console.log(`Tanggal Kembali: ${formatTanggal(data.tanggalKembali)}`);
        console.log(`Denda         : Rp${data.denda.toLocaleString("id-ID")}`);
        console.log("Status        : Dikembalikan");
    } else {
        const terlambat: number = hitungHariTerlambat(data.tanggalJatuhTempo, new Date());
        console.log(`Status        : Dipinjam (${formatKeterlambatan(terlambat)})`);
    }
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk menampilkan daftar peminjaman dalam bentuk daftar rapi
function tampilTabelPeminjaman(data: Peminjaman[], judul: string, pesanKosong: string): void {
    console.log(`\n========== ${judul} ==========`);

    // Menangani data kosong
    if (data.length === 0) {
        console.log(pesanKosong);
    } else {
        // Menampilkan setiap transaksi menggunakan forEach
        data.forEach(item => cetakPeminjaman(item));
        console.log(`\nTotal: ${data.length} transaksi`);
    }
}

// ==========================================================
// BAGIAN 5: FUNGSI INPUT DENGAN VALIDASI
// ==========================================================

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca teks yang wajib diisi (diulang sampai tidak kosong)
async function bacaTeks(pesan: string): Promise<string> {
    // Perulangan while berjalan sampai pengguna mengisi teks
    while (true) {
        const teks: string = (await rl.question(pesan)).trim();

        // Memeriksa apakah input kosong
        if (teks === "") {
            console.log("Input tidak boleh kosong. Silakan coba lagi.");
        } else {
            return teks;
        }
    }
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca angka bulat yang valid dalam rentang minimal dan maksimal
async function bacaAngka(pesan: string, minimal: number = 0, maksimal: number = Number.MAX_SAFE_INTEGER): Promise<number> {
    while (true) {
        const teks: string = (await rl.question(pesan)).trim();
        const angka: number = Number(teks);

        // Validasi bertingkat: kosong, bukan angka, bukan bulat, di bawah minimal, di atas maksimal
        if (teks === "") {
            console.log("Input tidak boleh kosong. Silakan coba lagi.");
        } else if (Number.isNaN(angka) || !Number.isInteger(angka)) {
            console.log("Input harus berupa angka bulat yang valid.");
        } else if (angka < minimal) {
            console.log(`Angka tidak boleh kurang dari ${minimal}.`);
        } else if (angka > maksimal) {
            console.log(`Angka tidak boleh lebih dari ${maksimal}.`);
        } else {
            return angka;
        }
    }
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca teks opsional: jika dikosongkan maka nilai lama dipertahankan
async function bacaTeksOpsional(pesan: string, nilaiLama: string): Promise<string> {
    const teks: string = (await rl.question(pesan)).trim();
    return teks === "" ? nilaiLama : teks;
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca angka opsional: jika dikosongkan maka nilai lama dipertahankan
async function bacaAngkaOpsional(pesan: string, nilaiLama: number, minimal: number = 0, maksimal: number = Number.MAX_SAFE_INTEGER): Promise<number> {
    while (true) {
        const teks: string = (await rl.question(pesan)).trim();

        // Jika kosong, nilai lama dipertahankan
        if (teks === "") {
            return nilaiLama;
        }

        const angka: number = Number(teks);

        // Validasi angka bulat dan rentang nilai
        if (Number.isNaN(angka) || !Number.isInteger(angka) || angka < minimal || angka > maksimal) {
            console.log(`Input harus berupa angka bulat antara ${minimal} dan ${maksimal}.`);
        } else {
            return angka;
        }
    }
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca tanggal format DD-MM-YYYY (kosong berarti hari ini)
async function bacaTanggalOpsional(pesan: string): Promise<Date> {
    while (true) {
        const teks: string = (await rl.question(pesan)).trim();

        // Jika kosong, memakai tanggal hari ini
        if (teks === "") {
            return new Date();
        }

        // Memvalidasi format tanggal
        const tanggal: Date | null = parseTanggal(teks);
        if (tanggal !== null) {
            return tanggal;
        }
        console.log("Format tanggal salah atau tanggal tidak ada. Gunakan DD-MM-YYYY.");
    }
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk meminta konfirmasi Y/N (diulang sampai jawaban valid)
async function bacaKonfirmasi(pesan: string): Promise<boolean> {
    while (true) {
        const jawaban: string = (await rl.question(pesan)).trim().toLowerCase();

        if (jawaban === "y") {
            return true;
        } else if (jawaban === "n") {
            return false;
        } else {
            console.log("Jawaban tidak valid. Ketik Y atau N.");
        }
    }
}

// Chandra Solahudin Adhari (@chandragamteng-creator)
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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Fungsi untuk membaca filter tambahan pencarian (1 = semua, 2 dan 3 = filter)
async function bacaFilter(label2: string, label3: string): Promise<number> {
    // Menampilkan pilihan filter
    console.log("\nFilter tambahan:");
    console.log("1. Semua");
    console.log(`2. ${label2}`);
    console.log(`3. ${label3}`);
    const pilihan: string = (await rl.question("Pilih filter (1-3): ")).trim();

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

// ==========================================================
// BAGIAN 6: FITUR CREATE (TAMBAH DATA)
// ==========================================================

// Chandra Solahudin Adhari (@chandragamteng-creator)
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

// Chandra Solahudin Adhari (@chandragamteng-creator)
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

// Chandra Solahudin Adhari (@chandragamteng-creator)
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
                const pilihanDurasi: string = (await rl.question("Pilih durasi (1-3): ")).trim();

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

// ==========================================================
// BAGIAN 7: FITUR READ (TAMPIL DATA)
// ==========================================================

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk menampilkan seluruh buku dalam bentuk tabel
function tampilSemuaBuku(): void {
    console.log("\n========== DAFTAR BUKU ==========");

    // Menangani data kosong
    if (daftarBuku.length === 0) {
        console.log("Data buku masih kosong.");
    } else {
        console.log("No | Kode | Judul                | Pengarang            | Tahun | Stok | Status");

        // Perulangan for klasik untuk menampilkan setiap buku
        for (let i = 0; i < daftarBuku.length; i++) {
            const buku: Buku | undefined = daftarBuku[i];

            // Melewati posisi kosong agar aman dari nilai undefined
            if (buku === undefined) {
                continue;
            }

            console.log(
                `${String(i + 1).padEnd(2)} | ${buku.id.padEnd(4)} | ${buku.judul.padEnd(20)} | ` +
                `${buku.pengarang.padEnd(20)} | ${String(buku.tahunTerbit).padEnd(5)} | ` +
                `${String(buku.stok).padEnd(4)} | ${buku.tersedia ? "Tersedia" : "Habis"}`
            );
        }
        console.log(`\nTotal: ${daftarBuku.length} buku`);
    }
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk menampilkan seluruh anggota dalam bentuk tabel
function tampilSemuaAnggota(): void {
    console.log("\n========== DAFTAR ANGGOTA ==========");

    // Menangani data kosong
    if (daftarAnggota.length === 0) {
        console.log("Data anggota masih kosong.");
    } else {
        console.log("ID   | Nama                 | Kontak               | Pinjaman Aktif");

        // Perulangan for...of untuk menampilkan setiap anggota
        for (const anggota of daftarAnggota) {
            console.log(
                `${anggota.id.padEnd(4)} | ${anggota.nama.padEnd(20)} | ${anggota.kontak.padEnd(20)} | ` +
                `${hitungPinjamanAktif(anggota.id)}`
            );
        }
        console.log(`\nTotal: ${daftarAnggota.length} anggota`);
    }
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk menampilkan detail satu data berdasarkan kode/ID
async function tampilDetail(): Promise<void> {
    console.log("\n========== DETAIL DATA ==========");
    console.log("1. Detail Buku");
    console.log("2. Detail Anggota");
    console.log("3. Detail Peminjaman");
    const pilihan: string = (await rl.question("Pilih jenis data (1-3): ")).trim();

    switch (pilihan) {
        case "1": {
            // Mencari buku berdasarkan kode
            const buku: Buku | undefined = cariBukuById(await bacaTeks("Masukkan kode buku: "));
            if (buku !== undefined) {
                cetakBuku(buku);
            } else {
                console.log("Data tidak ditemukan.");
            }
            break;
        }

        case "2": {
            // Mencari anggota berdasarkan ID
            const anggota: Anggota | undefined = cariAnggotaById(await bacaTeks("Masukkan ID anggota: "));
            if (anggota !== undefined) {
                cetakAnggota(anggota);
            } else {
                console.log("Data tidak ditemukan.");
            }
            break;
        }

        case "3": {
            // Mencari transaksi berdasarkan nomor
            const nomor: number = await bacaAngka("Masukkan ID transaksi: ", 1);
            const transaksi: Peminjaman | undefined = daftarPeminjaman.find(data => data.id === nomor);
            if (transaksi !== undefined) {
                cetakPeminjaman(transaksi);
            } else {
                console.log("Data tidak ditemukan.");
            }
            break;
        }

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// ==========================================================
// BAGIAN 8: FITUR UPDATE (UBAH DATA, PENGEMBALIAN, PERPANJANGAN)
// ==========================================================

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk mengubah data buku berdasarkan kode
async function ubahBuku(): Promise<void> {
    console.log("\n========== UBAH DATA BUKU ==========");

    // Menangani data kosong
    if (daftarBuku.length === 0) {
        console.log("Data buku masih kosong.");
        return;
    }

    // Mencari buku berdasarkan kode
    const buku: Buku | undefined = cariBukuById(await bacaTeks("Masukkan kode buku yang diubah: "));
    if (buku === undefined) {
        console.log("Buku dengan kode tersebut tidak ditemukan.");
        return;
    }

    // Menampilkan nilai lama terlebih dahulu
    console.log("\nData saat ini:");
    cetakBuku(buku);
    console.log("\nTekan Enter jika tidak ingin mengubah kolom.");

    // Meminta nilai baru untuk setiap kolom (boleh dilewati)
    buku.judul = await bacaTeksOpsional(`Judul baru [${buku.judul}]: `, buku.judul);
    buku.pengarang = await bacaTeksOpsional(`Pengarang baru [${buku.pengarang}]: `, buku.pengarang);
    buku.tahunTerbit = await bacaAngkaOpsional(`Tahun baru [${buku.tahunTerbit}]: `, buku.tahunTerbit, 1000, new Date().getFullYear());
    buku.stok = await bacaAngkaOpsional(`Stok baru [${buku.stok}]: `, buku.stok, 0);

    // Menyesuaikan status tersedia dengan stok terbaru
    perbaruiStatusTersedia(buku);
    simpanData();

    console.log("\nData buku berhasil diubah.");
    cetakBuku(buku);
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk mengubah data anggota berdasarkan ID
async function ubahAnggota(): Promise<void> {
    console.log("\n========== UBAH DATA ANGGOTA ==========");

    // Menangani data kosong
    if (daftarAnggota.length === 0) {
        console.log("Data anggota masih kosong.");
        return;
    }

    // Mencari anggota berdasarkan ID
    const anggota: Anggota | undefined = cariAnggotaById(await bacaTeks("Masukkan ID anggota yang diubah: "));
    if (anggota === undefined) {
        console.log("Anggota dengan ID tersebut tidak ditemukan.");
        return;
    }

    // Menampilkan nilai lama terlebih dahulu
    console.log("\nData saat ini:");
    cetakAnggota(anggota);
    console.log("\nTekan Enter jika tidak ingin mengubah kolom.");

    // Meminta nilai baru (boleh dilewati)
    anggota.nama = await bacaTeksOpsional(`Nama baru [${anggota.nama}]: `, anggota.nama);
    anggota.kontak = await bacaTeksOpsional(`Kontak baru [${anggota.kontak}]: `, anggota.kontak);
    simpanData();

    console.log("\nData anggota berhasil diubah.");
    cetakAnggota(anggota);
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk memproses pengembalian buku dan menghitung denda
async function kembalikanBuku(): Promise<void> {
    console.log("\n========== PENGEMBALIAN BUKU ==========");

    // Meminta nomor transaksi (angka valid dan tidak negatif)
    const nomor: number = await bacaAngka("Masukkan ID transaksi: ", 1);
    const transaksi: Peminjaman | undefined = daftarPeminjaman.find(data => data.id === nomor);

    // Memeriksa apakah transaksi ditemukan dan belum dikembalikan
    if (transaksi !== undefined && !transaksi.status) {
        // Meminta tanggal kembali (kosong = hari ini) dan memvalidasi formatnya
        const tanggalKembali: Date = await bacaTanggalOpsional("Tanggal kembali DD-MM-YYYY (Enter = hari ini): ");

        // Menghitung keterlambatan dan denda
        const hariTerlambat: number = hitungHariTerlambat(transaksi.tanggalJatuhTempo, tanggalKembali);

        // Mengubah data transaksi
        transaksi.status = true;
        transaksi.tanggalKembali = tanggalKembali;
        transaksi.denda = hitungDenda(hariTerlambat);

        // Menambahkan kembali stok buku jika bukunya masih ada
        const buku: Buku | undefined = cariBukuById(transaksi.idBuku);
        if (buku !== undefined) {
            buku.stok += 1;
            perbaruiStatusTersedia(buku);
        }
        simpanData();

        console.log("\n===== BUKTI PENGEMBALIAN BUKU =====");
        cetakPeminjaman(transaksi);
        console.log(`Keterangan    : ${formatKeterlambatan(hariTerlambat)}`);
    } else {
        console.log("Transaksi tidak ditemukan atau buku sudah dikembalikan.");
    }
}

// Yohanes Fetra Situmorang (@yohanesfetras)
// Fungsi untuk memperpanjang peminjaman (memperbarui tanggal jatuh tempo)
async function perpanjangPeminjaman(): Promise<void> {
    console.log("\n========== PERPANJANG PEMINJAMAN ==========");

    // Meminta nomor transaksi
    const nomor: number = await bacaAngka("Masukkan ID transaksi: ", 1);
    const transaksi: Peminjaman | undefined = daftarPeminjaman.find(data => data.id === nomor);

    // Memeriksa transaksi dan aturan perpanjangan satu per satu
    if (transaksi === undefined || transaksi.status) {
        console.log("Transaksi tidak ditemukan atau buku sudah dikembalikan.");
    } else if (hitungHariTerlambat(transaksi.tanggalJatuhTempo, new Date()) > 0) {
        console.log("Peminjaman sudah terlambat dan tidak dapat diperpanjang.");
    } else if (transaksi.jumlahPerpanjangan >= MAKS_PERPANJANGAN) {
        console.log(`Perpanjangan sudah mencapai batas maksimal (${MAKS_PERPANJANGAN}x).`);
    } else {
        // Meminta jumlah minggu perpanjangan (1 atau 2 minggu)
        const minggu: number = await bacaAngka("Perpanjang berapa minggu (1-2): ", 1, 2);

        // Menghitung tambahan hari menggunakan compound operator *=
        let tambahan: number = 7;
        tambahan *= minggu;

        // Memperbarui tanggal jatuh tempo dan jumlah perpanjangan (+=)
        transaksi.tanggalJatuhTempo = tambahHari(transaksi.tanggalJatuhTempo, tambahan);
        transaksi.jumlahPerpanjangan += 1;
        simpanData();

        console.log(`\nPeminjaman diperpanjang ${tambahan} hari.`);
        cetakPeminjaman(transaksi);
    }
}

// ==========================================================
// BAGIAN 9: FITUR DELETE (HAPUS DATA)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk menghapus buku berdasarkan kode dengan konfirmasi Y/N
async function hapusBuku(): Promise<void> {
    console.log("\n========== HAPUS BUKU ==========");

    // Menangani data kosong
    if (daftarBuku.length === 0) {
        console.log("Data buku masih kosong.");
        return;
    }

    // Mencari posisi buku di dalam array menggunakan findIndex
    const kode: string = (await bacaTeks("Masukkan kode buku yang dihapus: ")).toUpperCase();
    const indeks: number = daftarBuku.findIndex(buku => buku.id === kode);

    if (indeks === -1) {
        console.log("Buku dengan kode tersebut tidak ditemukan.");
        return;
    }

    // Cek keterkaitan: buku yang masih dipinjam tidak boleh dihapus
    if (daftarPeminjaman.some(data => data.idBuku === kode && !data.status)) {
        console.log("Buku tidak dapat dihapus karena masih ada peminjaman aktif.");
        return;
    }

    // Mengambil buku pada posisi tersebut dan memastikan datanya ada
    const bukuDihapus: Buku | undefined = daftarBuku[indeks];
    if (bukuDihapus === undefined) {
        console.log("Buku dengan kode tersebut tidak ditemukan.");
        return;
    }

    // Menampilkan data lalu meminta konfirmasi
    cetakBuku(bukuDihapus);
    const yakin: boolean = await bacaKonfirmasi("\nYakin hapus buku ini? (Y/N): ");

    // Menghapus data dari array menggunakan splice jika dikonfirmasi
    if (yakin) {
        daftarBuku.splice(indeks, 1);
        simpanData();
        console.log("Buku berhasil dihapus.");
    } else {
        console.log("Penghapusan dibatalkan.");
    }
}

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk menghapus anggota berdasarkan ID dengan konfirmasi Y/N
async function hapusAnggota(): Promise<void> {
    console.log("\n========== HAPUS ANGGOTA ==========");

    // Menangani data kosong
    if (daftarAnggota.length === 0) {
        console.log("Data anggota masih kosong.");
        return;
    }

    // Mencari posisi anggota di dalam array menggunakan findIndex
    const kode: string = (await bacaTeks("Masukkan ID anggota yang dihapus: ")).toUpperCase();
    const indeks: number = daftarAnggota.findIndex(anggota => anggota.id === kode);

    if (indeks === -1) {
        console.log("Anggota dengan ID tersebut tidak ditemukan.");
        return;
    }

    // Cek keterkaitan: anggota dengan peminjaman aktif tidak boleh dihapus
    if (hitungPinjamanAktif(kode) > 0) {
        console.log("Anggota tidak dapat dihapus karena masih memiliki peminjaman aktif.");
        return;
    }

    // Mengambil anggota pada posisi tersebut dan memastikan datanya ada
    const anggotaDihapus: Anggota | undefined = daftarAnggota[indeks];
    if (anggotaDihapus === undefined) {
        console.log("Anggota dengan ID tersebut tidak ditemukan.");
        return;
    }

    // Menampilkan data lalu meminta konfirmasi
    cetakAnggota(anggotaDihapus);
    const yakin: boolean = await bacaKonfirmasi("\nYakin hapus anggota ini? (Y/N): ");

    // Menghapus data dari array menggunakan splice jika dikonfirmasi
    if (yakin) {
        daftarAnggota.splice(indeks, 1);
        simpanData();
        console.log("Anggota berhasil dihapus.");
    } else {
        console.log("Penghapusan dibatalkan.");
    }
}

// ==========================================================
// BAGIAN 10: FITUR SEARCH (KATA KUNCI + FILTER)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk mengambil teks buku sesuai kriteria pencarian (return string)
function ambilTeksBuku(buku: Buku, kriteria: string): string {
    // Menentukan kolom yang dicari menggunakan switch
    switch (kriteria) {
        case "judul":
            return buku.judul;

        case "pengarang":
            return buku.pengarang;

        default:
            return buku.id;
    }
}

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk mencari buku berdasarkan judul, pengarang, atau kode
async function cariBuku(kriteria: string): Promise<void> {
    console.log(`\n========== CARI BUKU BERDASARKAN ${kriteria.toUpperCase()} ==========`);

    // Meminta kata kunci dan filter status
    const kataKunci: string = (await bacaTeks("Masukkan kata kunci: ")).toLowerCase();
    const filter: number = await bacaFilter("Hanya yang tersedia", "Hanya yang tidak tersedia");

    // Menyaring data menggunakan filter (kata kunci tanpa membedakan huruf besar/kecil)
    const hasil: Buku[] = daftarBuku.filter(buku => {
        const cocokKata: boolean = ambilTeksBuku(buku, kriteria).toLowerCase().includes(kataKunci);
        const cocokStatus: boolean =
            filter === 1 || (filter === 2 && buku.tersedia) || (filter === 3 && !buku.tersedia);
        return cocokKata && cocokStatus;
    });

    // Menampilkan jumlah dan hasil pencarian
    console.log(`\nDitemukan ${hasil.length} data.`);
    if (hasil.length === 0) {
        console.log("Data tidak ditemukan.");
    } else {
        hasil.forEach(buku => cetakBuku(buku));
    }
}

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk mencari anggota berdasarkan nama
async function cariAnggota(): Promise<void> {
    console.log("\n========== CARI ANGGOTA BERDASARKAN NAMA ==========");

    // Meminta kata kunci dan filter status peminjaman
    const kataKunci: string = (await bacaTeks("Masukkan kata kunci nama: ")).toLowerCase();
    const filter: number = await bacaFilter("Hanya yang sedang meminjam", "Hanya yang tidak sedang meminjam");

    // Menyaring data menggunakan filter
    const hasil: Anggota[] = daftarAnggota.filter(anggota => {
        const cocokKata: boolean = anggota.nama.toLowerCase().includes(kataKunci);
        const aktif: number = hitungPinjamanAktif(anggota.id);
        const cocokStatus: boolean = filter === 1 || (filter === 2 && aktif > 0) || (filter === 3 && aktif === 0);
        return cocokKata && cocokStatus;
    });

    // Menampilkan jumlah dan hasil pencarian
    console.log(`\nDitemukan ${hasil.length} data.`);
    if (hasil.length === 0) {
        console.log("Data tidak ditemukan.");
    } else {
        hasil.forEach(anggota => cetakAnggota(anggota));
    }
}

// Muhammad Rafi Dhiyaul Haq (@mrafidhiyaulhaq756)
// Fungsi untuk mencari riwayat peminjaman milik satu anggota atau satu buku
async function cariRiwayat(): Promise<void> {
    console.log("\n========== CARI RIWAYAT PEMINJAMAN ==========");
    console.log("1. Berdasarkan anggota");
    console.log("2. Berdasarkan buku");
    const pilihan: string = (await rl.question("Pilih (1-2): ")).trim();

    switch (pilihan) {
        case "1": {
            // Mencari anggota lalu menyaring peminjamannya
            const anggota: Anggota | undefined = cariAnggotaById(await bacaTeks("Masukkan ID anggota: "));
            if (anggota !== undefined) {
                const hasil: Peminjaman[] = daftarPeminjaman.filter(data => data.idAnggota === anggota.id);
                tampilTabelPeminjaman(hasil, `RIWAYAT ${anggota.nama.toUpperCase()}`, "Anggota ini belum pernah meminjam.");
            } else {
                console.log("Data tidak ditemukan.");
            }
            break;
        }

        case "2": {
            // Mencari buku lalu menyaring peminjamannya
            const buku: Buku | undefined = cariBukuById(await bacaTeks("Masukkan kode buku: "));
            if (buku !== undefined) {
                const hasil: Peminjaman[] = daftarPeminjaman.filter(data => data.idBuku === buku.id);
                tampilTabelPeminjaman(hasil, `RIWAYAT ${buku.judul.toUpperCase()}`, "Buku ini belum pernah dipinjam.");
            } else {
                console.log("Data tidak ditemukan.");
            }
            break;
        }

        default:
            console.log("Pilihan tidak valid.");
            break;
    }
}

// ==========================================================
// BAGIAN 11: SUBMENU DAN MENU UTAMA
// ==========================================================

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Submenu Tambah (Create)
async function menuTambah(): Promise<void> {
    console.log("\n--- TAMBAH DATA ---");
    console.log("1. Tambah Buku");
    console.log("2. Tambah Anggota");
    console.log("3. Catat Peminjaman Baru");
    const pilihan: string = (await rl.question("Pilih (1-3): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Submenu Lihat (Read)
async function menuLihat(): Promise<void> {
    console.log("\n--- LIHAT DATA ---");
    console.log("1. Semua Buku");
    console.log("2. Semua Anggota");
    console.log("3. Semua Peminjaman");
    console.log("4. Peminjaman Aktif");
    console.log("5. Detail Satu Data (berdasarkan kode/ID)");
    const pilihan: string = (await rl.question("Pilih (1-5): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Submenu Ubah (Update)
async function menuUbah(): Promise<void> {
    console.log("\n--- UBAH DATA ---");
    console.log("1. Ubah Data Buku");
    console.log("2. Ubah Data Anggota");
    console.log("3. Proses Pengembalian Buku");
    console.log("4. Perpanjang Peminjaman");
    const pilihan: string = (await rl.question("Pilih (1-4): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Submenu Hapus (Delete)
async function menuHapus(): Promise<void> {
    console.log("\n--- HAPUS DATA ---");
    console.log("1. Hapus Buku");
    console.log("2. Hapus Anggota");
    const pilihan: string = (await rl.question("Pilih (1-2): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Submenu Cari (Search)
async function menuCari(): Promise<void> {
    console.log("\n--- CARI DATA ---");
    console.log("1. Cari Buku berdasarkan Judul");
    console.log("2. Cari Buku berdasarkan Pengarang");
    console.log("3. Cari Buku berdasarkan Kode");
    console.log("4. Cari Anggota berdasarkan Nama");
    console.log("5. Cari Riwayat Peminjaman (per anggota / per buku)");
    const pilihan: string = (await rl.question("Pilih (1-5): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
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
        const pilihan: string = (await rl.question("\nMasukkan pilihan (1-6): ")).trim();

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

// Chandra Solahudin Adhari (@chandragamteng-creator)
// Menjalankan fungsi utama dan menangani kesalahan tak terduga
main().catch((error: unknown) => {
    console.error("Terjadi kesalahan:", error);
    rl.close();
});