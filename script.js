// === VARIABLES GLOBALES ===
let receiptCounter = 1;
let historyData = [];
let selectedDate = new Date().toISOString().split('T')[0];
const timeString = new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'});

// === INITIALISATION ===
window.onload = function() {
    // Initialiser la date du jour
    const dateInput = document.getElementById('receiptDateInput');
    if(dateInput) dateInput.value = selectedDate;
    
    loadData();
    console.log("✅ Application initialisée.");
};

// Gestionnaire changement de date
const dateInput = document.getElementById('receiptDateInput');
if(dateInput) {
    dateInput.addEventListener('change', function(){
        selectedDate = this.value;
        showStatus('✅ Date mise à jour : ' + formatDate(selectedDate), 'success');
        saveData();
    });
}

// === FORMAT DATE (JJ/MM/AAAA) ===
function formatDate(isoDate) {
    if(!isoDate) return "";
    const parts = isoDate.split('-');
    if(parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// === CHARGER DONNEES ===
function loadData() {
    try {
        const saved = localStorage.getItem('wci_sortie_data');
        if (saved) {
            const data = JSON.parse(saved);
            receiptCounter = data.receiptCounter || 1;
            historyData = data.history || [];
            selectedDate = data.selectedDate || selectedDate;
            
            const nextEl = document.getElementById('nextNumber');
            const dateEl = document.getElementById('receiptDateInput');
            
            if(nextEl) nextEl.textContent = receiptCounter;
            if(dateEl) dateEl.value = selectedDate;
            
            loadHistory();
        }
    } catch (e) { console.error("Erreur chargement:", e); }
}

// === SAUVEGARDER DONNEES ===
function saveData() {
    try {
        localStorage.setItem('wci_sortie_data', JSON.stringify({
            receiptCounter: receiptCounter,
            history: historyData,
            selectedDate: selectedDate,
            lastSave: new Date().toISOString()
        }));
    } catch (e) { console.error("Erreur sauvegarde:", e); }
}

// === CONTROLES ===
window.setCustomStartNumber = function() {
    const input = document.getElementById('customStartInput');
    const val = parseInt(input.value);
    if (isNaN(val) || val < 1) { alert("⚠️ Numéro invalide."); return; }
    receiptCounter = val;
    const nextEl = document.getElementById('nextNumber');
    if(nextEl) nextEl.textContent = receiptCounter;
    input.value = '';
    showStatus('✅ Numéro défini à ' + val, 'success');
    saveData();
};

window.resetAllData = function() {
    if(confirm("⚠️ Tout effacer ? Cette action est irréversible.")) {
        localStorage.removeItem('wci_sortie_data');
        receiptCounter = 1;
        historyData = [];
        selectedDate = new Date().toISOString().split('T')[0];
        const nextEl = document.getElementById('nextNumber');
        const dateEl = document.getElementById('receiptDateInput');
        if(nextEl) nextEl.textContent = 1;
        if(dateEl) dateEl.value = selectedDate;
        loadHistory();
        showStatus('🗑️ Réinitialisé.', 'success');
    }
};

// === CONVERSION MONTANT EN LETTRES ===
function numberToWords(n) {
    if (!n || isNaN(n)) return "ZÉRO";
    n = parseInt(n);
    if (n === 0) return "ZÉRO";
    const ones = ["", "UN", "DEUX", "TROIS", "QUATRE", "CINQ", "SIX", "SEPT", "HUIT", "NEUF"];
    const teens = ["DIX", "ONZE", "DOUZE", "TREIZE", "QUATORZE", "QUINZE", "SEIZE", "DIX-SEPT", "DIX-HUIT", "DIX-NEUF"];
    const tens = ["", "", "VINGT", "TRENTE", "QUARANTE", "CINQUANTE", "SOIXANTE", "SOIXANTE-DIX", "QUATRE-VINGT", "QUATRE-VINGT-DIX"];
    
    function part(num) {
        let s = "";
        if(num > 99) { s += (Math.floor(num/100) === 1 ? "CENT " : ones[Math.floor(num/100)] + " CENT "); num %= 100; }
        if(num >= 10 && num < 20) { s += teens[num-10] + " "; num = 0; }
        else if(num >= 20) { s += tens[Math.floor(num/10)]; num %= 10; if(num > 0) s += "-" + ones[num]; s += " "; }
        else if(num > 0) s += ones[num] + " ";
        return s.trim();
    }
    let res = "";
    if(n >= 1000000) { let m = Math.floor(n/1000000); res += (m===1 ? "UN MILLION " : part(m) + " MILLIONS "); n %= 1000000; }
    if(n >= 1000) { let k = Math.floor(n/1000); res += (k===1 ? "MILLE " : part(k) + " MILLE "); n %= 1000; }
    if(n > 0) res += part(n);
    return res.trim() + " CFA FRANC BCEAO UNIQUEMENT";
}

// === OBTENIR PROCHAIN NUMERO ===
function getReceiptNumber() {
    let current = receiptCounter;
    receiptCounter++;
    const nextEl = document.getElementById('nextNumber');
    if(nextEl) nextEl.textContent = receiptCounter;
    saveData();
    return current;
}

// === CREATION DU REÇU HTML ===
function createReceiptHTML(number, beneficiary, amount, purpose, date) {
    const amountStr = amount.toLocaleString('fr-FR');
    const amountWords = numberToWords(amount);
    const refNumber = "WCI" + number + "X" + Math.floor(Math.random()*1000);
    const benName = beneficiary ? beneficiary.toUpperCase() : "INCONNU";
    const purp = purpose ? purpose.toUpperCase() : "DIVERS";

    // Note: On utilise des styles inline critiques pour s'assurer qu'ils sont capturés
    return `
    <div class="receipt-card" style="width: 190mm; height: 91mm; background: white; color: black; font-family: Arial, sans-serif; box-sizing: border-box; padding: 6mm; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid #ccc;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 4px; margin-bottom: 4px;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="font-size:20px;">✔️</div>
                <div>
                    <div style="font-size:9px; font-weight:bold;">SORTIE DE FONDS TERMINÉE AVEC SUCCÈS</div>
                    <div style="font-size:14px; font-weight:900; text-transform:uppercase;">WCI DJAGBLE</div>
                </div>
            </div>
            <div style="font-size:8px; font-weight:bold; text-transform:uppercase; color:#28a745;">SUCCÈS</div>
        </div>
        
        <div style="font-size:9px; line-height:1.2; flex-grow:1;">
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Direction générale</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">WCI DJAGBLE - SIÈGE</span></div>
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Date de transaction</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">${date}</span></div>
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Compte débité</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">140013590011</span></div>
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Bénéficiaire</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">${benName}</span></div>
            
            <div style="display:flex; margin-top:4px;"><span style="width:110px; font-weight:normal; color:#333;">Montant en mots</span><span style="font-style:italic; color:#444; text-transform:uppercase; font-size:8.5px;">${amountWords}</span></div>
            
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Montant</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">XOF ${amountStr}</span></div>
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Référence</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">${refNumber}</span></div>
            <div style="display:flex; margin-bottom:1.5px;"><span style="width:110px; font-weight:normal; color:#333;">Narration</span><span style="font-weight:bold; color:#000; text-transform:uppercase;">${purp} PAR ${benName} TEL 98771861</span></div>
        </div>

        <div style="margin-top:4px; border-top:1px dotted #999; padding-top:3px; position:relative;">
            <div style="flex:1; font-size:6.5px; color:#666;">
                Date: ${date} ${timeString}<br>Signature de l'opérateur
            </div>
            
            <!-- TAMPON -->
            <div style="position:absolute; right:45mm; bottom:14mm; width:38mm; height:18mm; border:2px solid #5c8ebd; color:#5c8ebd; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:8px; font-weight:bold; text-transform:uppercase; transform:rotate(-15deg); opacity:0.7; background:rgba(255,255,255,0.8); border-radius:4px; line-height:1.1; z-index:10;">
                <span>WCI DJAGBLE</span>
                <span>CACHE COMPTABLE</span>
            </div>

            <!-- SIGNATURES -->
            <div style="display:flex; justify-content:space-between; gap:3px; width:100%; margin-top:2px;">
                <div style="text-align:center; flex:1;">
                    <div style="font-weight:bold; text-transform:uppercase; font-size:6px; color:#333;">Comptable</div>
                    <div style="height:10px; border-bottom:1px solid #000; margin-bottom:1px;"></div>
                    <div style="font-weight:bold; font-size:7px; text-transform:uppercase;">Nwachukwu</div>
                    <div style="font-size:5.5px; color:#666; font-style:italic;">Visa</div>
                </div>
                <div style="text-align:center; flex:1;">
                    <div style="font-weight:bold; text-transform:uppercase; font-size:6px; color:#333;">Autorisé</div>
                    <div style="height:10px; border-bottom:1px solid #000; margin-bottom:1px;"></div>
                    <div style="font-weight:bold; font-size:7px; text-transform:uppercase;">FMC Aline</div>
                    <div style="font-size:5.5px; color:#666; font-style:italic;">Visa</div>
                </div>
                <div style="text-align:center; flex:1;">
                    <div style="font-weight:bold; text-transform:uppercase; font-size:6px; color:#333;">Approuvé (Pr)</div>
                    <div style="height:10px; border-bottom:1px solid #000; margin-bottom:1px;"></div>
                    <div style="font-weight:bold; font-size:7px; text-transform:uppercase;">Pr</div>
                    <div style="font-size:5.5px; color:#666; font-style:italic;">Visa</div>
                </div>
                <div style="text-align:center; flex:1;">
                    <div style="font-weight:bold; text-transform:uppercase; font-size:6px; color:#333;">Reçu Par</div>
                    <div style="height:10px; border-bottom:1px solid #000; margin-bottom:1px;"></div>
                    <div style="font-weight:bold; font-size:7px; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${beneficiary}</div>
                    <div style="font-size:5.5px; color:#666; font-style:italic;">Bénéficiaire</div>
                </div>
            </div>
        </div>
    </div>
    `;
}

// === APERCU ===
window.generatePreview = function() {
    const container = document.getElementById('previewContainer');
    if(!container) return;
    container.innerHTML = '';
    let count = 0;
    const displayDate = formatDate(selectedDate);

    for(let i=1; i<=3; i++) {
        const amount = document.getElementById('amount'+i).value;
        const name = document.getElementById('name'+i).value;
        const purpose = document.getElementById('purpose'+i).value;
        if(amount && name) {
            count++;
            const html = createReceiptHTML(receiptCounter + (count-1), name, parseInt(amount), purpose, displayDate);
            container.innerHTML += html;
            if(i<3) container.innerHTML += '<div style="border-top:2px dashed #ccc; margin:10px 0;"></div>';
        }
    }
    if(count===0) container.innerHTML = '<div class="empty-state">Remplissez au moins une sortie de fonds</div>';
    showStatus('✅ Aperçu généré', 'success');
};

// === GENERATION PDF (CORRECTION MAJEURE ICI) ===
window.generatePDF = async function() {
    console.log("Début génération PDF...");

    // 1. Vérification stricte des librairies
    if (typeof window.jspdf === 'undefined') {
        alert("❌ ERREUR : La librairie jsPDF n'est pas chargée. Vérifiez votre connexion internet.");
        return;
    }
    if (typeof window.html2canvas === 'undefined') {
        alert("❌ ERREUR : La librairie html2canvas n'est pas chargée. Vérifiez votre connexion internet.");
        return;
    }

    const entries = [];
    const displayDate = formatDate(selectedDate);

    for(let i=1; i<=3; i++) {
        const amount = document.getElementById('amount'+i).value;
        const name = document.getElementById('name'+i).value;
        const purpose = document.getElementById('purpose'+i).value;
        if(amount && name) entries.push({ amount: parseInt(amount), name, purpose });
    }

    if(entries.length === 0) { alert("⚠️ Remplissez au moins un formulaire."); return; }

    const loadingOverlay = document.getElementById('loadingOverlay');
    if(loadingOverlay) loadingOverlay.classList.add('show');

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        const receiptWidthMM = 190;
        const receiptHeightMM = 91; 
        let yPos = 10;

        for(let i=0; i<entries.length; i++) {
            const entry = entries[i];
            const receiptNo = getReceiptNumber();
            
            // 2. Création d'un conteneur propre hors écran
            const wrapper = document.createElement('div');
            wrapper.style.position = 'absolute';
            wrapper.style.top = '-10000px';
            wrapper.style.left = '0';
            wrapper.style.width = '190mm'; // Largeur exacte
            wrapper.style.height = '91mm'; // Hauteur exacte
            wrapper.style.backgroundColor = '#ffffff';
            wrapper.style.zIndex = '-9999';
            wrapper.style.overflow = 'hidden';
            
            // Injection du HTML
            wrapper.innerHTML = createReceiptHTML(receiptNo, entry.name, entry.amount, entry.purpose, displayDate);
            document.body.appendChild(wrapper);

            const elementToCapture = wrapper.firstElementChild;

            // 3. Délai CRITIQUE pour laisser le navigateur calculer les styles
            await new Promise(r => setTimeout(r, 300)); 

            // 4. Capture avec options robustes
            const canvas = await html2canvas(elementToCapture, {
                scale: 2, // Qualité x2
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                width: elementToCapture.offsetWidth,
                height: elementToCapture.offsetHeight,
                windowWidth: elementToCapture.offsetWidth,
                windowHeight: elementToCapture.offsetHeight,
                scrollX: 0,
                scrollY: 0
            });

            // Nettoyage immédiat
            document.body.removeChild(wrapper);

            const imgData = canvas.toDataURL('image/png');
            
            // Vérification si l'image est valide avant ajout
            if(imgData.length < 100) {
                console.warn("Image trop petite, skip");
                continue;
            }

            doc.addImage(imgData, 'PNG', 10, yPos, receiptWidthMM, receiptHeightMM);

            // Ligne de coupe
            if(i < 2) {
                const nextY = yPos + receiptHeightMM + 3;
                doc.setDrawColor(200); 
                doc.setLineWidth(0.3); 
                doc.setLineDash([2, 2]);
                doc.line(10, nextY, 200, nextY);
                doc.setLineDash([]);
                yPos = nextY + 3;
            }
            
            addToHistory(receiptNo, entry.name, entry.amount);
        }

        const fileName = `WCI_Sortie_Fonds_${selectedDate}.pdf`;
        doc.save(fileName);
        
        showStatus('✅ PDF généré et téléchargé !', 'success');

    } catch (error) {
        console.error("ERREUR PDF DETAILLÉE:", error);
        alert("❌ Une erreur est survenue lors de la génération :\n" + error.message);
    } finally {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if(loadingOverlay) loadingOverlay.classList.remove('show');
    }
};

// === HISTORIQUE ===
function addToHistory(no, name, amount) {
    historyData.unshift({ no, name, amount, date: formatDate(selectedDate), timestamp: new Date().toLocaleString() });
    if(historyData.length > 50) historyData.pop();
    loadHistory(); saveData();
}

function loadHistory() {
    const list = document.getElementById('historyList');
    if(!list) return;
    if(historyData.length === 0) { list.innerHTML = '<div style="padding:10px; color:#999; text-align:center;">Vide</div>'; return; }
    list.innerHTML = historyData.slice(0, 10).map(h => `<div class="history-item"><div><strong>#${h.no}</strong> - ${h.name}<br><small>${h.date}</small></div><div style="font-weight:bold;">${h.amount.toLocaleString('fr-FR')} FCFA</div></div>`).join('');
}

window.clearHistory = function() { if(confirm('Effacer tout l\'historique ?')) { historyData = []; loadHistory(); saveData(); } };

// === EXPORT / IMPORT ===
window.exportData = function() {
    const blob = new Blob([JSON.stringify({counter: receiptCounter, history: historyData, selectedDate}, null, 2)], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `WCI_Backup_${selectedDate}.json`; a.click();
};

window.importData = function(e) {
    const file = e.target.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const data = JSON.parse(evt.target.result);
            if(data.counter) receiptCounter = data.counter;
            if(data.history) historyData = data.history;
            if(data.selectedDate) selectedDate = data.selectedDate;
            const nextEl = document.getElementById('nextNumber');
            const dateEl = document.getElementById('receiptDateInput');
            if(nextEl) nextEl.textContent = receiptCounter;
            if(dateEl) dateEl.value = selectedDate;
            saveData(); loadHistory();
            showStatus('📂 Sauvegarde chargée', 'success');
        } catch(err) { alert('Fichier invalide'); }
    };
    reader.readAsText(file); e.target.value = '';
};

function showStatus(msg, type) {
    const el = document.getElementById('status');
    if(!el) return;
    el.textContent = msg; el.className = `status ${type} show`;
    setTimeout(() => { if(el.textContent === msg) el.className = 'status'; }, 4000);
}