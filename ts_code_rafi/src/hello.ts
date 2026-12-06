// ==========================================================
// PENYIMPANAN DATA (FILE JSON)
// ==========================================================
// Muhammad Rafi Dhiyaul Haq
// Fungsi untuk menyimpan data ke dalam file JSON 
function simpanData(): void {
    // Menyusun seluruh data dalam satu objek
     const data: DataTersimpan = {
            buku: daftarBuku,
            anggota: daftarAnggota,
            peminjaman: daftarPeminjaman,
            pengembalian: daftarPengembalian,
    };

    // Menulis file dan menangani kemungkinan error
    try {
       fs.writeFileSync(FILE_DATA, JSON.stringify(data, null, 2), "utf-8");
    } catch (error: unknown) {
       console.log("Peringatan: data gagal disimpan ke file.");
    }
}

// Muhammad Rafi Dhiyaul Haq
// Penyimpanan JSON: muat data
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
        if (!Array.isArray(data.buku) || !Array.isArray(data.anggota) ||
!Array.isArray(data.peminjaman)) {
            throw new Error("Format file data tidak sesuai.");
        }
        // Mengubah teks tanggal pada peminjaman kembali menjadi objek Date
        const peminjamanPulih: Peminjaman[] = data.peminjaman.map(p => ({
          ...p,
          tanggalPeminjaman: new Date(p.tanggalPeminjaman),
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

// Muhammad Rafi Dhiyaul Haq
// Integrasi operator: denda dan keterlambatan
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

// Fungsi untuk menghitung denda = selisih hari x tarif (return number)
function hitungDenda(hariTerlambat: number): number {
     return hariTerlambat * DENDA_PER_HARI;
}

// Fungsi untuk mengubah jumlah hari menjadi teks "minggu dan hari" (return string)
function formatKeterlambatan(hari: number): string {
    // Jika tidak terlambat, kembalikan teks tepat waktu
    if (hari <= 0) {
        return "Tepat waktu";
    }

    // Menghitung minggu penuh (operator /) dan sisa hari (operator modulus %)
    const minggu: number = Math.floor(hari / 7);
    const sisaHari: number = hari % 7;

     return Terlambat ${hari} hari (${minggu} minggu ${sisaHari} hari);
}

// ==========================================================
// FUNGSI BANTU (PENCARIAN, TANGGAL, DAN HITUNGAN)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq
// Search: cari data berdasarkan ID
// Fungsi untuk mencari buku berdasarkan kode (find)
function cariBukuById(id: string): Buku | undefined {
    // Kode dibersihkan dan diubah ke huruf besar agar tidak sensitif huruf
    const idBersih: string = id.trim().toUpperCase();
    return daftarBuku.find(buku => buku.id === idBersih);
}

// Fungsi untuk mencari anggota berdasarkan ID (find)
function cariAnggotaById(id: string): Anggota | undefined {
    const idBersih: string = id.trim().toUpperCase();
    return daftarAnggota.find(anggota => anggota.id === idBersih);
}

// Fungsi untuk mengambil nama anggota dari ID (menangani data yang sudah dihapus)
function namaAnggotaDari(id: string): string {
    const anggota: Anggota | undefined = cariAnggotaById(id);
    return anggota !== undefined ? anggota.nama : "(data anggota sudah dihapus)";
}

// Fungsi untuk mengambil judul buku dari kode (menangani data yang sudah dihapus)
function judulBukuDari(id: string): string {
    const buku: Buku | undefined = cariBukuById(id);
    return buku !== undefined ? buku.judul : "(data buku sudah dihapus)";
}

// ==========================================================
// BAGIAN 9: FITUR DELETE (HAPUS DATA)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq
// Delete buku
// Fungsi untuk menghapus buku berdasarkan kode dengan konfirmasi Y/N
async function hapusBuku(): Promise<void> {
    console.log("\n========== HAPUS BUKU ==========");

    // Menangani data kosong
    if (daftarBuku.length === 0) {
        console.log("Data buku masih kosong.");
        return;
    }

    // Mencari posisi buku di dalam array menggunakan findIndex
    const kode: string = (await bacaTeks("Masukkan kode buku yang dihapus:
")).toUpperCase();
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

// Muhammad Rafi Dhiyaul Haq
// Delete anggota
// Fungsi untuk menghapus anggota berdasarkan ID dengan konfirmasi Y/N
async function hapusAnggota(): Promise<void> {
    console.log("\n========== HAPUS ANGGOTA ==========");

    // Menangani data kosong
    if (daftarAnggota.length === 0) {
        console.log("Data anggota masih kosong.");
        return;
    }   

     // Mencari posisi anggota di dalam array menggunakan findIndex
     const kode: string = (await bacaTeks("Masukkan ID anggota yang dihapus: 
")).toUpperCase();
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
// FITUR SEARCH (KATA KUNCI + FILTER)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq
// Search buku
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

// Fungsi untuk mencari buku berdasarkan judul, pengarang, atau kode
async function cariBuku(kriteria: string): Promise<void> {
    console.log(\n========== CARI BUKU BERDASARKAN ${kriteria.toUpperCase()} ==========);

    // Meminta kata kunci dan filter status
    const kataKunci: string = (await bacaTeks("Masukkan kata kunci: ")).toLowerCase();
    const filter: number = await bacaFilter("Hanya yang tersedia", "Hanya yang tidak tersedia");

    // Menyaring data menggunakan filter (kata kunci tanpa membedakan huruf besar/kecil)
    const hasil: Buku[] = daftarBuku.filter(buku => {
        const cocokKata: boolean = ambilTeksBuku(buku, 
kriteria).toLowerCase().includes(kataKunci);
        const cocokStatus: boolean =
            filter === 1 || (filter === 2 && buku.tersedia) || (filter === 3 && !buku.tersedia);
        return cocokKata && cocokStatus;
    });

    // Menampilkan jumlah dan hasil pencarian
    console.log(\nDitemukan ${hasil.length} data.);
    if (hasil.length === 0) {
        console.log("Data tidak ditemukan.");
    } else {
        hasil.forEach(buku => cetakBuku(buku));
    }
}

// Muhammad Rafi Dhiyaul Haq
// Search anggota
// Fungsi untuk mencari anggota berdasarkan nama
async function cariAnggota(): Promise<void> {
    console.log("\n========== CARI ANGGOTA BERDASARKAN NAMA ==========");

    // Meminta kata kunci dan filter status peminjaman
    const kataKunci: string = (await bacaTeks("Masukkan kata kunci nama: 
")).toLowerCase();
    const filter: number = await bacaFilter("Hanya yang sedang meminjam", "Hanya yang tidak sedang meminjam");

    // Menyaring data menggunakan filter
    const hasil: Anggota[] = daftarAnggota.filter(anggota => {
        const cocokKata: boolean = anggota.nama.toLowerCase().includes(kataKunci);
        const aktif: number = hitungPinjamanAktif(anggota.id);
        const cocokStatus: boolean = filter === 1 || (filter === 2 && aktif > 0) || (filter === 3 && aktif === 0);
        return cocokKata && cocokStatus;
    });

    // Menampilkan jumlah dan hasil pencarian
    console.log(\nDitemukan ${hasil.length} data.);
    if (hasil.length === 0) {
        console.log("Data tidak ditemukan.");
    } else {
        hasil.forEach(anggota => cetakAnggota(anggota));
    }   
}

// Muhammad Rafi Dhiyaul Haq
// Search riwayat
// Fungsi untuk mencari riwayat peminjaman milik satu anggota atau satu buku
async function cariRiwayat(): Promise<void> {
    console.log("\n========== CARI RIWAYAT PEMINJAMAN ==========");
    console.log("1. Berdasarkan anggota");
    console.log("2. Berdasarkan buku");
    const pilihan: string = (await tanya("Pilih (1-2): ")).trim();

    switch (pilihan) {
        case "1":
            // Mencari anggota lalu menyaring peminjamannya
            const anggota: Anggota | undefined = cariAnggotaById(await bacaTeks("Masukkan ID anggota: "));
            if (anggota !== undefined) {
                const hasil: Peminjaman[] = daftarPeminjaman.filter(data => data.idAnggota === anggota.id);
                tampilTabelPeminjaman(hasil, RIWAYAT ${anggota.nama.toUpperCase()}, "Anggota ini belum pernah meminjam.");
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
                 tampilTabelPeminjaman(hasil, RIWAYAT ${buku.judul.toUpperCase()}, "Buku ini belum pernah dipinjam.");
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




























