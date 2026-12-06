// Yohanes Fetra Situmorang
// Tampilan buku dan anggota
// Fungsi untuk mencetak satu buku secara lengkap
function cetakBuku(buku: Buku): void {
    console.log("--------------------------------");
    console.log(Kode Buku   : ${buku.id});
    console.log(Judul       : ${buku.judul});
    console.log(Pengarang   : ${buku.pengarang});
    console.log(Tahun Terbit: ${buku.tahunTerbit});
    console.log(Stok        : ${buku.stok});
    console.log(Status      : ${buku.tersedia ? "Tersedia" : "Tidak tersedia"});
}

// Fungsi untuk mencetak satu anggota secara lengkap
function cetakAnggota(anggota: Anggota): void {
    console.log("--------------------------------");
    console.log(ID Anggota  : ${anggota.id});
    console.log(Nama        : ${anggota.nama});
    console.log(Kontak      : ${anggota.kontak});
    console.log(Pinjaman aktif: ${hitungPinjamanAktif(anggota.id)} buku);
}
// Yohanes Fetra Situmorang
// Tampilan peminjaman
// Fungsi untuk mencetak satu transaksi peminjaman secara lengkap
function cetakPeminjaman(data: Peminjaman): void {
    console.log("--------------------------------");
    console.log(ID Transaksi  : ${data.id});
    console.log(Anggota       : ${data.idAnggota} - ${namaAnggotaDari(data.idAnggota)});
    console.log(Buku          : ${data.idBuku} - ${judulBukuDari(data.idBuku)});
    console.log(Tanggal Pinjam: ${formatTanggal(data.tanggalPinjam)});
    console.log(Jatuh Tempo   : ${formatTanggal(data.tanggalJatuhTempo)});
    console.log(Perpanjangan  : ${data.jumlahPerpanjangan}x);
   // Menampilkan informasi sesuai status pengembalian
    if (data.status && data.tanggalKembali !== null) {
        console.log(Tanggal Kembali: ${formatTanggal(data.tanggalKembali)});
        console.log(Denda         : Rp${data.denda.toLocaleString("id-ID")});
        console.log("Status        : Dikembalikan");
    } else {
        const terlambat: number = hitungHariTerlambat(data.tanggalJatuhTempo, new Date());
        console.log(Status        : Dipinjam (${formatKeterlambatan(terlambat)}));
    }
}// Fungsi untuk menampilkan daftar peminjaman dalam bentuk daftar rapi
function tampilTabelPeminjaman(data: Peminjaman[], judul: string, pesanKosong: string): void {
    console.log(\n========== ${judul} ==========);

    // Menangani data kosong
    if (data.length === 0) {
        console.log(pesanKosong);
    } else {
        // Menampilkan setiap transaksi menggunakan forEach
        data.forEach(item => cetakPeminjaman(item));
        console.log(\nTotal: ${data.length} transaksi);
    }
}
// Yohanes Fetra Situmorang
// Read buku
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
                ${String(buku.stok).padEnd(4)} | ${buku.tersedia ? "Tersedia" : "Habis"}
            );
        }
        console.log(\nTotal: ${daftarBuku.length} buku);
    }
}
// Yohanes Fetra Situmorang
// Read anggota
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
                ${hitungPinjamanAktif(anggota.id)}
            );
        }
        console.log(\nTotal: ${daftarAnggota.length} anggota);
    }
}

// Yohanes Fetra Situmorang
// Read detail data
// Fungsi untuk menampilkan detail satu data berdasarkan kode/ID
async function tampilDetail(): Promise<void> {
    console.log("\n========== DETAIL DATA ==========");
    console.log("1. Detail Buku");
    console.log("2. Detail Anggota");
    console.log("3. Detail Peminjaman");
    const pilihan: string = (await tanya("Pilih jenis data (1-3): ")).trim();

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
// Yohanes Fetra Situmorang
// Update buku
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
// Yohanes Fetra Situmorang
// Update pengembalian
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
        console.log(Keterangan    : ${formatKeterlambatan(hariTerlambat)});
    } else {
        console.log("Transaksi tidak ditemukan atau buku sudah dikembalikan.");
    }
}

// Yohanes Fetra Situmorang
// Update perpanjangan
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
        console.log(Perpanjangan sudah mencapai batas maksimal (${MAKS_PERPANJANGAN}x).);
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

        console.log(\nPeminjaman diperpanjang ${tambahan} hari.);
        cetakPeminjaman(transaksi);
    }
}