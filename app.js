// ==================== GLOBAL VARIABLES ====================
let databaseBahan = [];
let bahanItems = [];
let overheadItems = [];
let deferredPrompt;
let riwayatHitung = [];
let chartInstance = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    // Set tanggal hari ini
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('tanggalProduksi').value = today;
    
    // Load data dari localStorage
    loadDatabase();
    loadRiwayat();
    
    // Tambah baris default
    tambahBahan();
    tambahOverhead();
    
    // Update counter
    updateBahanCounter();
    updateOverheadCounter();
    
    // Register service worker
    registerSW();
    
    // Setup chart jika ada canvas
    setupChart();
    
    // Animasi AOS sederhana
    observeElements();
});

// ==================== TAB NAVIGATION ====================
function showTab(tabName) {
    // Update bottom nav
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('active');
        if (btn.querySelector('span').textContent.toLowerCase().includes(tabName)) {
            btn.classList.add('active');
        }
    });
    
    // Update tab pane
    document.querySelectorAll('.tab-pane').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    
    // Refresh data jika perlu
    if (tabName === 'database') {
        renderDatabaseTable();
    } else if (tabName === 'laporan') {
        renderRiwayat();
        updateChart();
    } else if (tabName === 'hitung') {
        checkHasilVisibility();
    }
    
    // Vibrate sedikit untuk feedback (opsional)
    if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(10);
    }
}

// ==================== DATABASE FUNCTIONS ====================
function loadDatabase() {
    const saved = localStorage.getItem('dimsum_database_pro');
    if (saved) {
        databaseBahan = JSON.parse(saved);
    } else {
        // Data default premium
        databaseBahan = [
            { kode: 'B001', nama: 'Daging Ayam Fillet', satuan: 'Kg', harga: 35000 },
            { kode: 'B002', nama: 'Daging Udang', satuan: 'Kg', harga: 65000 },
            { kode: 'B003', nama: 'Tepung Tapioka', satuan: 'Kg', harga: 12000 },
            { kode: 'B004', nama: 'Tepung Terigu', satuan: 'Kg', harga: 10000 },
            { kode: 'B005', nama: 'Bawang Putih', satuan: 'Kg', harga: 25000 },
            { kode: 'B006', nama: 'Bawang Merah', satuan: 'Kg', harga: 30000 },
            { kode: 'B007', nama: 'Daun Bawang', satuan: 'Ikat', harga: 5000 },
            { kode: 'B008', nama: 'Wortel', satuan: 'Kg', harga: 8000 },
            { kode: 'B009', nama: 'Kulit Pangsit', satuan: 'Pack', harga: 8000 },
            { kode: 'B010', nama: 'Kulit Lumpia', satuan: 'Pack', harga: 10000 },
            { kode: 'B011', nama: 'Putih Telur', satuan: 'Butir', harga: 2000 },
            { kode: 'B012', nama: 'Telur Utuh', satuan: 'Butir', harga: 2500 },
            { kode: 'B013', nama: 'Gula Pasir', satuan: 'Kg', harga: 15000 },
            { kode: 'B014', nama: 'Garam', satuan: 'Bungkus', harga: 2000 },
            { kode: 'B015', nama: 'Merica Bubuk', satuan: 'Bungkus', harga: 3000 },
            { kode: 'B016', nama: 'Minyak Wijen', satuan: 'Botol', harga: 15000 },
            { kode: 'B017', nama: 'Kecap Asin', satuan: 'Botol', harga: 12000 },
            { kode: 'B018', nama: 'Saus Sambal', satuan: 'Botol', harga: 10000 },
            { kode: 'B019', nama: 'Saus Tiram', satuan: 'Botol', harga: 18000 },
            { kode: 'B020', nama: 'Minyak Goreng', satuan: 'Liter', harga: 14000 }
        ];
        saveDatabase();
    }
    updateTotalBahanDb();
}

function saveDatabase() {
    localStorage.setItem('dimsum_database_pro', JSON.stringify(databaseBahan));
    renderDatabaseTable();
    updateTotalBahanDb();
}

function updateTotalBahanDb() {
    document.getElementById('totalBahanDb').textContent = databaseBahan.length;
    
    // Hitung total nilai inventory
    const totalNilai = databaseBahan.reduce((sum, item) => sum + item.harga, 0);
    document.getElementById('totalNilaiInventory').textContent = formatRupiah(totalNilai);
}

function renderDatabaseTable() {
    const tbody = document.getElementById('databaseBody');
    if (!tbody) return;
    
    const searchTerm = document.getElementById('searchDatabase')?.value?.toLowerCase() || '';
    
    let filteredBahan = databaseBahan;
    if (searchTerm) {
        filteredBahan = databaseBahan.filter(b => 
            b.nama.toLowerCase().includes(searchTerm) || 
            b.kode.toLowerCase().includes(searchTerm)
        );
    }
    
    tbody.innerHTML = '';
    
    filteredBahan.forEach((bahan, index) => {
        const originalIndex = databaseBahan.findIndex(b => b.kode === bahan.kode);
        const row = document.createElement('tr');
        row.style.animation = `fadeIn 0.3s ease ${index * 0.05}s both`;
        row.innerHTML = `
            <td><span class="badge-code">${bahan.kode}</span></td>
            <td>${bahan.nama}</td>
            <td>${bahan.satuan}</td>
            <td class="text-right">${formatRupiah(bahan.harga)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon-small edit" onclick="editBahanDatabase('${bahan.kode}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon-small delete" onclick="hapusBahanDatabase('${bahan.kode}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function searchBahan() {
    renderDatabaseTable();
}

function tambahBahanDatabase() {
    // Modal sederhana dengan prompt (bisa ditingkatkan)
    Swal.fire({
        title: 'Tambah Bahan Baru',
        html: `
            <input type="text" id="kode" class="swal2-input" placeholder="Kode Bahan">
            <input type="text" id="nama" class="swal2-input" placeholder="Nama Bahan">
            <input type="text" id="satuan" class="swal2-input" placeholder="Satuan">
            <input type="number" id="harga" class="swal2-input" placeholder="Harga">
        `,
        confirmButtonText: 'Simpan',
        showCancelButton: true,
        cancelButtonText: 'Batal',
        preConfirm: () => {
            const kode = document.getElementById('kode').value;
            const nama = document.getElementById('nama').value;
            const satuan = document.getElementById('satuan').value;
            const harga = document.getElementById('harga').value;
            
            if (!kode || !nama || !satuan || !harga) {
                Swal.showValidationMessage('Semua field harus diisi');
                return false;
            }
            
            return { kode, nama, satuan, harga: parseInt(harga) };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            databaseBahan.push(result.value);
            saveDatabase();
            showToast('Bahan berhasil ditambahkan!', 'success');
            
            // Refresh select options di tab produksi
            refreshBahanOptions();
        }
    });
}

function editBahanDatabase(kode) {
    const bahan = databaseBahan.find(b => b.kode === kode);
    if (!bahan) return;
    
    Swal.fire({
        title: 'Edit Bahan',
        html: `
            <input type="text" id="nama" class="swal2-input" placeholder="Nama Bahan" value="${bahan.nama}">
            <input type="text" id="satuan" class="swal2-input" placeholder="Satuan" value="${bahan.satuan}">
            <input type="number" id="harga" class="swal2-input" placeholder="Harga" value="${bahan.harga}">
        `,
        confirmButtonText: 'Update',
        showCancelButton: true,
        cancelButtonText: 'Batal',
        preConfirm: () => {
            const nama = document.getElementById('nama').value;
            const satuan = document.getElementById('satuan').value;
            const harga = document.getElementById('harga').value;
            
            if (!nama || !satuan || !harga) {
                Swal.showValidationMessage('Semua field harus diisi');
                return false;
            }
            
            return { nama, satuan, harga: parseInt(harga) };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            bahan.nama = result.value.nama;
            bahan.satuan = result.value.satuan;
            bahan.harga = result.value.harga;
            saveDatabase();
            showToast('Bahan berhasil diupdate!', 'success');
            
            // Refresh select options
            refreshBahanOptions();
        }
    });
}

function hapusBahanDatabase(kode) {
    Swal.fire({
        title: 'Yakin ingin menghapus?',
        text: 'Bahan yang dihapus tidak bisa dikembalikan!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#EF4444',
        cancelButtonColor: '#6B7280',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            databaseBahan = databaseBahan.filter(b => b.kode !== kode);
            saveDatabase();
            showToast('Bahan berhasil dihapus!', 'success');
            
            // Refresh select options
            refreshBahanOptions();
        }
    });
}

function refreshBahanOptions() {
    // Update semua select options di bahan items
    bahanItems.forEach((item, index) => {
        const select = document.getElementById(`bahanSelect_${index}`);
        if (select) {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Pilih Bahan</option>';
            databaseBahan.forEach(b => {
                const option = document.createElement('option');
                option.value = b.kode;
                option.textContent = `${b.nama} (${b.satuan})`;
                if (b.kode === currentValue) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        }
    });
}

// ==================== BAHAN FUNCTIONS ====================
function tambahBahan() {
    const container = document.getElementById('bahanContainer');
    const index = bahanItems.length;
    
    const div = document.createElement('div');
    div.className = 'bahan-item';
    div.id = `bahanItem_${index}`;
    
    // Buat select options
    let options = '<option value="">Pilih Bahan</option>';
    databaseBahan.forEach(b => {
        options += `<option value="${b.kode}">${b.nama} (${b.satuan})</option>`;
    });
    
    div.innerHTML = `
        <select id="bahanSelect_${index}" class="bahan-select" onchange="pilihBahan(${index})">
            ${options}
        </select>
        <div class="input-with-satuan">
            <input type="number" id="bahanJumlah_${index}" class="bahan-jumlah" placeholder="Jumlah" min="0" step="0.01" value="0" onchange="updateBahanSubtotal(${index})">
            <span class="satuan-text" id="bahanSatuan_${index}"></span>
        </div>
        <div class="bahan-subtotal" id="bahanSubtotal_${index}">Rp 0</div>
        <button class="btn-delete" onclick="hapusBahan(${index})">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    container.appendChild(div);
    bahanItems.push({
        index: index,
        kode: '',
        jumlah: 0,
        subtotal: 0
    });
    
    updateBahanCounter();
    
    // Animasi
    div.style.animation = 'slideIn 0.3s ease';
}

function pilihBahan(index) {
    const select = document.getElementById(`bahanSelect_${index}`);
    const kode = select.value;
    bahanItems[index].kode = kode;
    
    // Update satuan
    const bahan = databaseBahan.find(b => b.kode === kode);
    const satuanSpan = document.getElementById(`bahanSatuan_${index}`);
    if (bahan) {
        satuanSpan.textContent = bahan.satuan;
    } else {
        satuanSpan.textContent = '';
    }
    
    updateBahanSubtotal(index);
}

function updateBahanSubtotal(index) {
    const jumlah = parseFloat(document.getElementById(`bahanJumlah_${index}`).value) || 0;
    bahanItems[index].jumlah = jumlah;
    
    const bahan = databaseBahan.find(b => b.kode === bahanItems[index].kode);
    if (bahan) {
        const subtotal = jumlah * bahan.harga;
        bahanItems[index].subtotal = subtotal;
        document.getElementById(`bahanSubtotal_${index}`).textContent = formatRupiah(subtotal);
    }
}

function hapusBahan(index) {
    const container = document.getElementById('bahanContainer');
    const item = document.getElementById(`bahanItem_${index}`);
    
    // Animasi hapus
    item.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
        container.removeChild(item);
        bahanItems.splice(index, 1);
        
        // Update indexes
        for (let i = 0; i < bahanItems.length; i++) {
            bahanItems[i].index = i;
            const itemElement = document.getElementById(`bahanItem_${i + 1}`);
            if (itemElement) {
                itemElement.id = `bahanItem_${i}`;
                // Update IDs dalam element
                updateElementIds(itemElement, i);
            }
        }
        
        updateBahanCounter();
    }, 280);
}

function updateElementIds(element, newIndex) {
    // Update select
    const select = element.querySelector('select');
    if (select) select.id = `bahanSelect_${newIndex}`;
    
    // Update jumlah input
    const jumlahInput = element.querySelector('.bahan-jumlah');
    if (jumlahInput) jumlahInput.id = `bahanJumlah_${newIndex}`;
    
    // Update satuan span
    const satuanSpan = element.querySelector('.satuan-text');
    if (satuanSpan) satuanSpan.id = `bahanSatuan_${newIndex}`;
    
    // Update subtotal div
    const subtotalDiv = element.querySelector('.bahan-subtotal');
    if (subtotalDiv) subtotalDiv.id = `bahanSubtotal_${newIndex}`;
    
    // Update delete button onclick
    const deleteBtn = element.querySelector('.btn-delete');
    if (deleteBtn) deleteBtn.setAttribute('onclick', `hapusBahan(${newIndex})`);
}

function updateBahanCounter() {
    document.getElementById('bahanCounter').textContent = `${bahanItems.length} item`;
}

// ==================== OVERHEAD FUNCTIONS ====================
function tambahOverhead() {
    const container = document.getElementById('overheadContainer');
    const index = overheadItems.length;
    
    const div = document.createElement('div');
    div.className = 'overhead-item';
    div.id = `overheadItem_${index}`;
    
    div.innerHTML = `
        <select id="overheadJenis_${index}" class="overhead-jenis" onchange="pilihOverhead(${index})">
            <option value="">Pilih Jenis Overhead</option>
            <option value="Gas">🔥 Gas / BBM</option>
            <option value="Listrik">⚡ Listrik</option>
            <option value="Air">💧 Air</option>
            <option value="Kemasan">📦 Kemasan</option>
            <option value="Tenaga Kerja">👥 Tenaga Kerja</option>
            <option value="Saus">🥫 Saus & Bumbu</option>
            <option value="Transport">🚗 Transportasi</option>
            <option value="Lainnya">📌 Lainnya</option>
        </select>
        <input type="text" id="overheadNama_${index}" placeholder="Keterangan" class="overhead-nama">
        <div class="input-rupiah">
            <span class="rupiah-prefix">Rp</span>
            <input type="number" id="overheadBiaya_${index}" placeholder="Biaya" min="0" class="overhead-biaya" onchange="updateOverheadSubtotal(${index})">
        </div>
        <div class="overhead-subtotal" id="overheadSubtotal_${index}">Rp 0</div>
        <button class="btn-delete" onclick="hapusOverhead(${index})">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    container.appendChild(div);
    overheadItems.push({
        index: index,
        jenis: '',
        nama: '',
        biaya: 0
    });
    
    updateOverheadCounter();
    
    // Animasi
    div.style.animation = 'slideIn 0.3s ease';
}

function pilihOverhead(index) {
    const select = document.getElementById(`overheadJenis_${index}`);
    const jenis = select.value;
    overheadItems[index].jenis = jenis;
    
    // Auto-fill nama
    const namaInput = document.getElementById(`overheadNama_${index}`);
    if (jenis && !namaInput.value) {
        namaInput.value = jenis;
        overheadItems[index].nama = jenis;
    }
}

function updateOverheadSubtotal(index) {
    const biaya = parseFloat(document.getElementById(`overheadBiaya_${index}`).value) || 0;
    overheadItems[index].biaya = biaya;
    document.getElementById(`overheadSubtotal_${index}`).textContent = formatRupiah(biaya);
}

function hapusOverhead(index) {
    const container = document.getElementById('overheadContainer');
    const item = document.getElementById(`overheadItem_${index}`);
    
    // Animasi hapus
    item.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
        container.removeChild(item);
        overheadItems.splice(index, 1);
        
        // Update indexes
        for (let i = 0; i < overheadItems.length; i++) {
            overheadItems[i].index = i;
            const itemElement = document.getElementById(`overheadItem_${i + 1}`);
            if (itemElement) {
                itemElement.id = `overheadItem_${i}`;
                updateOverheadElementIds(itemElement, i);
            }
        }
        
        updateOverheadCounter();
    }, 280);
}

function updateOverheadElementIds(element, newIndex) {
    const jenisSelect = element.querySelector('.overhead-jenis');
    if (jenisSelect) jenisSelect.id = `overheadJenis_${newIndex}`;
    
    const namaInput = element.querySelector('.overhead-nama');
    if (namaInput) namaInput.id = `overheadNama_${newIndex}`;
    
    const biayaInput = element.querySelector('.overhead-biaya');
    if (biayaInput) biayaInput.id = `overheadBiaya_${newIndex}`;
    
    const subtotalDiv = element.querySelector('.overhead-subtotal');
    if (subtotalDiv) subtotalDiv.id = `overheadSubtotal_${newIndex}`;
    
    const deleteBtn = element.querySelector('.btn-delete');
    if (deleteBtn) deleteBtn.setAttribute('onclick', `hapusOverhead(${newIndex})`);
}

function updateOverheadCounter() {
    document.getElementById('overheadCounter').textContent = `${overheadItems.length} item`;
}

// ==================== PERHITUNGAN HPP ====================
function hitungHPP() {
    // Validasi
    if (bahanItems.length === 0) {
        showToast('Tambahkan minimal 1 bahan!', 'error');
        return;
    }
    
    let totalBahan = 0;
    let rincianBahan = [];
    
    // Hitung total bahan
    bahanItems.forEach((item, index) => {
        const jumlah = parseFloat(document.getElementById(`bahanJumlah_${index}`).value) || 0;
        const bahan = databaseBahan.find(b => b.kode === item.kode);
        if (bahan) {
            const subtotal = jumlah * bahan.harga;
            totalBahan += subtotal;
            rincianBahan.push({
                nama: bahan.nama,
                jumlah: jumlah,
                satuan: bahan.satuan,
                harga: bahan.harga,
                subtotal: subtotal
            });
        }
    });
    
    // Hitung total overhead
    let totalOverhead = 0;
    let rincianOverhead = [];
    
    overheadItems.forEach((item, index) => {
        const biaya = parseFloat(document.getElementById(`overheadBiaya_${index}`).value) || 0;
        totalOverhead += biaya;
        if (biaya > 0) {
            rincianOverhead.push({
                jenis: item.jenis || 'Lainnya',
                nama: document.getElementById(`overheadNama_${index}`).value || item.jenis || 'Overhead',
                biaya: biaya
            });
        }
    });
    
    const jumlahProduksi = parseFloat(document.getElementById('jumlahProduksi').value) || 1;
    const totalModal = totalBahan + totalOverhead;
    const hppPerPcs = totalModal / jumlahProduksi;
    
    // Simpan data untuk chart
    window.lastPerhitungan = {
        totalBahan,
        totalOverhead,
        totalModal,
        jumlahProduksi,
        hppPerPcs,
        rincianBahan,
        rincianOverhead,
        tanggal: new Date().toISOString(),
        namaProduk: document.getElementById('namaProduk').value
    };
    
    // Tampilkan hasil
    document.getElementById('totalBahan').textContent = formatRupiah(totalBahan);
    document.getElementById('totalOverhead').textContent = formatRupiah(totalOverhead);
    document.getElementById('totalModal').textContent = formatRupiah(totalModal);
    document.getElementById('hasilJumlah').textContent = `${jumlahProduksi} pcs`;
    document.getElementById('hppPerPcs').textContent = formatRupiah(hppPerPcs);
    document.getElementById('resultDate').textContent = new Date().toLocaleDateString('id-ID', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Reset margin
    document.getElementById('margin').value = 30;
    document.getElementById('marginSlider').value = 30;
    
    // Sembunyikan harga jual dulu
    document.getElementById('hargaJualContainer').style.display = 'none';
    
    // Tampilkan hasil card
    document.getElementById('hasilCard').style.display = 'block';
    document.getElementById('emptyState').style.display = 'none';
    
    // Scroll ke hasil
    document.getElementById('hasilCard').scrollIntoView({ behavior: 'smooth' });
    
    // Show tab kalkulator
    showTab('hitung');
    
    // Animasi
    document.querySelector('.premium-result').style.animation = 'pulse 0.5s ease';
    
    showToast('HPP berhasil dihitung!', 'success');
}

function updateMargin() {
    const slider = document.getElementById('marginSlider');
    const input = document.getElementById('margin');
    input.value = slider.value;
    hitungHargaJual();
}

function hitungHargaJual() {
    const hppText = document.getElementById('hppPerPcs').textContent;
    const hpp = parseFloat(hppText.replace(/[^0-9]/g, '')) || 0;
    const margin = parseFloat(document.getElementById('margin').value) || 0;
    
    const hargaJual = hpp * (1 + margin / 100);
    const hargaBulat = Math.ceil(hargaJual / 100) * 100;
    const estimasiProfit = hargaJual - hpp;
    const estimasiTotalProfit = estimasiProfit * (parseFloat(document.getElementById('jumlahProduksi').value) || 1);
    
    document.getElementById('hargaJual').textContent = formatRupiah(hargaJual);
    document.getElementById('hargaJualBulat').textContent = formatRupiah(hargaBulat);
    document.getElementById('estimasiProfit').textContent = formatRupiah(estimasiTotalProfit);
    document.getElementById('estimasiPersen').textContent = margin;
    
    document.getElementById('hargaJualContainer').style.display = 'block';
    
    // Animasi
    document.querySelector('.harga-jual-section').style.animation = 'pulse 0.3s ease';
}

// ==================== RIWAYAT FUNCTIONS ====================
function simpanHasil() {
    if (!window.lastPerhitungan) {
        showToast('Tidak ada hasil untuk disimpan!', 'error');
        return;
    }
    
    const riwayat = JSON.parse(localStorage.getItem('dimsum_riwayat') || '[]');
    
    const newItem = {
        ...window.lastPerhitungan,
        id: Date.now(),
        margin: document.getElementById('margin').value,
        hargaJual: document.getElementById('hargaJual')?.textContent || 'Rp 0',
        hargaJualBulat: document.getElementById('hargaJualBulat')?.textContent || 'Rp 0'
    };
    
    riwayat.unshift(newItem);
    
    // Batasi hanya 50 item terakhir
    if (riwayat.length > 50) {
        riwayat.pop();
    }
    
    localStorage.setItem('dimsum_riwayat', JSON.stringify(riwayat));
    showToast('Hasil disimpan ke riwayat!', 'success');
    
    // Update chart
    updateChart();
}

function loadRiwayat() {
    const saved = localStorage.getItem('dimsum_riwayat');
    if (saved) {
        riwayatHitung = JSON.parse(saved);
    } else {
        // Data contoh
        riwayatHitung = [
            {
                id: 1,
                namaProduk: 'Dimsum Ayam',
                tanggal: new Date().toISOString(),
                totalModal: 80650,
                jumlahProduksi: 50,
                hppPerPcs: 1613,
                margin: 30
            },
            {
                id: 2,
                namaProduk: 'Dimsum Udang',
                tanggal: new Date(Date.now() - 86400000).toISOString(),
                totalModal: 125000,
                jumlahProduksi: 40,
                hppPerPcs: 3125,
                margin: 35
            }
        ];
        localStorage.setItem('dimsum_riwayat', JSON.stringify(riwayatHitung));
    }
}

function renderRiwayat() {
    const container = document.getElementById('riwayatContainer');
    const emptyState = document.getElementById('emptyRiwayat');
    
    if (!container) return;
    
    const riwayat = JSON.parse(localStorage.getItem('dimsum_riwayat') || '[]');
    
    if (riwayat.length === 0) {
        emptyState.style.display = 'flex';
        container.innerHTML = '';
        return;
    }
    
    emptyState.style.display = 'none';
    
    container.innerHTML = riwayat.map((item, index) => `
        <div class="riwayat-item glass-card" style="animation: slideIn 0.3s ease ${index * 0.1}s both;">
            <div class="riwayat-header">
                <div>
                    <strong>${item.namaProduk || 'Produk'}</strong>
                    <small>${new Date(item.tanggal).toLocaleDateString('id-ID')}</small>
                </div>
                <span class="riwayat-badge">${item.jumlahProduksi} pcs</span>
            </div>
            <div class="riwayat-body">
                <div class="riwayat-detail">
                    <span>Total Modal</span>
                    <span>${formatRupiah(item.totalModal)}</span>
                </div>
                <div class="riwayat-detail">
                    <span>HPP per Pcs</span>
                    <span class="hpp-highlight">${formatRupiah(item.hppPerPcs)}</span>
                </div>
                <div class="riwayat-detail">
                    <span>Margin</span>
                    <span>${item.margin || 30}%</span>
                </div>
            </div>
            <div class="riwayat-actions">
                <button class="btn-small" onclick="lihatDetailRiwayat(${item.id})">
                    <i class="fas fa-eye"></i> Detail
                </button>
                <button class="btn-small" onclick="hapusRiwayat(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function lihatDetailRiwayat(id) {
    const riwayat = JSON.parse(localStorage.getItem('dimsum_riwayat') || '[]');
    const item = riwayat.find(r => r.id === id);
    
    if (!item) return;
    
    // Tampilkan modal detail
    Swal.fire({
        title: 'Detail Perhitungan',
        html: `
            <div style="text-align: left">
                <p><strong>Produk:</strong> ${item.namaProduk}</p>
                <p><strong>Tanggal:</strong> ${new Date(item.tanggal).toLocaleString('id-ID')}</p>
                <hr>
                <p><strong>Total Bahan:</strong> ${formatRupiah(item.totalBahan || 0)}</p>
                <p><strong>Total Overhead:</strong> ${formatRupiah(item.totalOverhead || 0)}</p>
                <p><strong>Total Modal:</strong> ${formatRupiah(item.totalModal)}</p>
                <p><strong>Jumlah Produksi:</strong> ${item.jumlahProduksi} pcs</p>
                <p><strong>HPP per Pcs:</strong> ${formatRupiah(item.hppPerPcs)}</p>
                <p><strong>Margin:</strong> ${item.margin || 30}%</p>
                <p><strong>Harga Jual:</strong> ${item.hargaJual || formatRupiah(item.hppPerPcs * (1 + (item.margin||30)/100))}</p>
            </div>
        `,
        confirmButtonText: 'Tutup'
    });
}

function hapusRiwayat(id) {
    Swal.fire({
        title: 'Hapus Riwayat?',
        text: 'Data yang dihapus tidak bisa dikembalikan',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#EF4444',
        cancelButtonColor: '#6B7280',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            let riwayat = JSON.parse(localStorage.getItem('dimsum_riwayat') || '[]');
            riwayat = riwayat.filter(r => r.id !== id);
            localStorage.setItem('dimsum_riwayat', JSON.stringify(riwayat));
            renderRiwayat();
            updateChart();
            showToast('Riwayat dihapus!', 'success');
        }
    });
}

function hapusSemuaRiwayat() {
    if (!confirm('Yakin ingin menghapus semua riwayat?')) return;
    
    localStorage.removeItem('dimsum_riwayat');
    renderRiwayat();
    updateChart();
    showToast('Semua riwayat dihapus!', 'success');
}

function resetPerhitungan() {
    document.getElementById('hasilCard').style.display = 'none';
    document.getElementById('emptyState').style.display = 'block';
    
    // Reset form
    document.getElementById('jumlahProduksi').value = 50;
    document.getElementById('margin').value = 30;
    document.getElementById('marginSlider').value = 30;
    
    showTab('produksi');
}

// ==================== CHART FUNCTIONS ====================
function setupChart() {
    const canvas = document.getElementById('biayaChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Data default
    const data = {
        labels: ['Bahan Baku', 'Overhead', 'Profit'],
        datasets: [{
            data: [65, 20, 15],
            backgroundColor: [
                '#8B5CF6',
                '#10B981',
                '#F59E0B'
            ],
            borderWidth: 0,
            borderRadius: 10
        }]
    };
    
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            family: 'Plus Jakarta Sans',
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

function updateChart() {
    if (!chartInstance) return;
    
    // Ambil data dari riwayat terbaru atau default
    const riwayat = JSON.parse(localStorage.getItem('dimsum_riwayat') || '[]');
    
    if (riwayat.length > 0) {
        const latest = riwayat[0];
        const total = latest.totalModal || 1;
        const bahanPersen = ((latest.totalBahan || 0) / total * 100).toFixed(1);
        const overheadPersen = ((latest.totalOverhead || 0) / total * 100).toFixed(1);
        const profitPersen = ((latest.hppPerPcs * (latest.margin||30)/100 * latest.jumlahProduksi) / total * 100).toFixed(1);
        
        chartInstance.data.datasets[0].data = [
            parseFloat(bahanPersen) || 65,
            parseFloat(overheadPersen) || 20,
            parseFloat(profitPersen) || 15
        ];
    } else {
        chartInstance.data.datasets[0].data = [65, 20, 15];
    }
    
    chartInstance.update();
}

// ==================== UTILITY FUNCTIONS ====================
function formatRupiah(angka) {
    if (isNaN(angka) || angka === null || angka === undefined) return 'Rp 0';
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(angka));
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    
    // Set icon berdasarkan type
    const icon = toast.querySelector('i');
    if (type === 'success') {
        icon.className = 'fas fa-check-circle';
        toast.style.background = 'linear-gradient(135deg, #10B981, #059669)';
    } else if (type === 'error') {
        icon.className = 'fas fa-exclamation-circle';
        toast.style.background = 'linear-gradient(135deg, #EF4444, #DC2626)';
    } else {
        icon.className = 'fas fa-info-circle';
        toast.style.background = 'linear-gradient(135deg, #3B82F6, #2563EB)';
    }
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function bagikanHasil() {
    const totalModal = document.getElementById('totalModal').textContent;
    const hpp = document.getElementById('hppPerPcs').textContent;
    const hargaJual = document.getElementById('hargaJualBulat').textContent;
    const produk = document.getElementById('namaProduk').value;
    
    const text = `📊 *Hasil HPP ${produk}*\n\n` +
                 `💰 Total Modal: ${totalModal}\n` +
                 `📦 HPP per Pcs: ${hpp}\n` +
                 `💵 Harga Jual: ${hargaJual}\n\n` +
                 `Dihitung menggunakan HPP Dimsum Calculator`;
    
    if (navigator.share) {
        navigator.share({
            title: 'HPP Dimsum',
            text: text
        }).catch(() => {
            copyToClipboard(text);
        });
    } else {
        copyToClipboard(text);
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Hasil disalin ke clipboard!', 'success');
    }).catch(() => {
        showToast('Gagal menyalin', 'error');
    });
}

function checkHasilVisibility() {
    const hasilCard = document.getElementById('hasilCard');
    const emptyState = document.getElementById('emptyState');
    
    if (hasilCard.style.display === 'block') {
        emptyState.style.display = 'none';
    } else {
        emptyState.style.display = 'block';
    }
}

function observeElements() {
    // Simple intersection observer untuk animasi scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.glass-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.5s ease';
        observer.observe(card);
    });
}

// ==================== PWA FUNCTIONS ====================
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Tampilkan install prompt setelah 3 detik
    setTimeout(() => {
        const lastShown = localStorage.getItem('install_prompt_last');
        const today = new Date().toDateString();
        
        if (lastShown !== today && !window.matchMedia('(display-mode: standalone)').matches) {
            document.getElementById('installPrompt').style.display = 'block';
        }
    }, 3000);
});

function installPWA() {
    if (!deferredPrompt) {
        showToast('Install tidak tersedia saat ini', 'error');
        return;
    }
    
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
            showToast('Aplikasi sedang diinstall...', 'success');
            closeInstallPrompt();
        }
        deferredPrompt = null;
    });
}

function closeInstallPrompt() {
    document.getElementById('installPrompt').style.display = 'none';
    localStorage.setItem('install_prompt_last', new Date().toDateString());
}

function registerSW() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('✅ Service Worker registered'))
            .catch(err => console.log('❌ Service Worker registration failed:', err));
    }
}

// ==================== ADDITIONAL CSS ANIMATIONS ====================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100px); }
    }
    
    .badge-code {
        background: linear-gradient(135deg, #8B5CF6, #7C3AED);
        color: white;
        padding: 4px 8px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
    }
    
    .action-buttons {
        display: flex;
        gap: 5px;
    }
    
    .btn-icon-small {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;
    }
    
    .btn-icon-small.edit {
        background: #10B981;
        color: white;
    }
    
    .btn-icon-small.delete {
        background: #EF4444;
        color: white;
    }
    
    .input-with-satuan {
        display: flex;
        align-items: center;
        gap: 5px;
    }
    
    .input-with-satuan input {
        flex: 1;
    }
    
    .satuan-text {
        min-width: 40px;
        font-size: 0.8rem;
        color: var(--gray);
    }
    
    .bahan-subtotal,
    .overhead-subtotal {
        font-weight: 600;
        color: var(--primary);
        text-align: right;
        padding: 0 10px;
        min-width: 80px;
    }
    
    .input-rupiah {
        display: flex;
        align-items: center;
        border: 1px solid #E5E7EB;
        border-radius: 8px;
        overflow: hidden;
    }
    
    .rupiah-prefix {
        background: #F3F4F6;
        padding: 12px;
        font-size: 0.9rem;
        color: var(--gray);
        border-right: 1px solid #E5E7EB;
    }
    
    .input-rupiah input {
        border: none;
        border-radius: 0;
        padding: 12px;
    }
    
    .riwayat-item {
        padding: 15px;
        margin-bottom: 10px;
    }
    
    .riwayat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
    }
    
    .riwayat-badge {
        background: var(--primary-light);
        color: white;
        padding: 4px 8px;
        border-radius: 20px;
        font-size: 0.7rem;
    }
    
    .riwayat-detail {
        display: flex;
        justify-content: space-between;
        padding: 5px 0;
        font-size: 0.9rem;
    }
    
    .hpp-highlight {
        font-weight: 700;
        color: var(--primary);
    }
    
    .riwayat-actions {
        display: flex;
        gap: 10px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid #E5E7EB;
    }
    
    .btn-small {
        flex: 1;
        padding: 8px;
        border: 1px solid var(--primary);
        background: transparent;
        color: var(--primary);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s;
    }
    
    .btn-small:hover {
        background: var(--primary);
        color: white;
    }
    
    .text-right {
        text-align: right;
    }
    
    /* SweetAlert2 Custom */
    .swal2-input {
        margin: 10px 0;
    }
`;

document.head.appendChild(style);