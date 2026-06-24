import React, { useState, useMemo } from 'react';

// --- CONFIGURATIONS GÉNÉRALES ---
const SOIL_TYPES = {
  SAND: { label: "Sable / Littoral (Lomé) - ~100 Ω·m", resistivity: 100 },
  CLAY: { label: "Argile / Terres d'éboulis - ~50 Ω·m", resistivity: 50 },
  ROCK: { label: "Rocheux / Montagneux (Kara) - ~1500 Ω·m", resistivity: 1500 }
};

const LOCAL_CATALOG = {
  cables: [
    { id: 'v2g15', name: 'Câble RO2V 3G1.5 mm² (Éclairage)', price: 450 },
    { id: 'v2g25', name: 'Câble RO2V 3G2.5 mm² (Prises)', price: 750 },
    { id: 'v2g40', name: 'Câble RO2V 3G4 mm² (Climatisation)', price: 1250 },
    { id: 'v2g60', name: 'Câble RO2V 3G6 mm² (Puissance)', price: 1950 },
    { id: 'v2g10', name: 'Câble RO2V 3G10 mm² (Ligne Principale)', price: 3200 }
  ],
  protection: {
    disj16: { name: 'Disjoncteur Ph+N 16A Schneider', price: 4500 },
    disj20: { name: 'Disjoncteur Ph+N 20A Schneider', price: 5500 },
    disj32: { name: 'Disjoncteur Ph+N 32A Schneider', price: 7500 },
    diff40: { name: 'Interrupteur Différentiel 40A 30mA AC', price: 32000 },
    diffTri: { name: 'Disjoncteur Différentiel Tétrapolaire 40A', price: 85000 },
    earthRod: { name: 'Piquet de Terre Cuivré 1.5m', price: 12000 },
    earthCable: { name: 'Câble Cuivre Nu 25 mm²', price: 3800 }
  }
};

const Icons = {
  Zap: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  Trash: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  Plus: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>,
  Upload: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  Lock: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
  Check: () => <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg>
};

export default function App() {
  // --- ÉTATS PARAMÉTRIQUES DE L'ARTISAN ---
  const [networkType, setNetworkType] = useState('MONO');
  const [soilResistivity, setSoilResistivity] = useState(100);
  const [artisanName, setArtisanName] = useState("ÉLECTRO-SERVICES LOMÉ");
  const [artisanPhone, setArtisanPhone] = useState("+228 90 00 00 00");
  const [clientName, setClientName] = useState("Villa Moderne - Avédji");
  const [projectLocation, setProjectLocation] = useState("Lomé, Togo");
  const [logoUrl, setLogoUrl] = useState(null);

  // --- ÉTATS DU SYSTÈME DE PAIEMENT SIMULÉ ---
  const [paymentMethod, setPaymentMethod] = useState('TMONEY'); // TMONEY, FLOOZ, WAVE
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // --- DÉPARTS DE CIRCUITS ---
  const [zones, setZones] = useState([
    { id: 1, name: 'Salon principal', outlets: 8, lights: 10, ac: 1, powerHeavy: 0, lengthMeters: 25, phaseAssignment: 'L1' },
    { id: 2, name: 'Cuisine & Dépendance', outlets: 6, lights: 6, ac: 0, powerHeavy: 1, lengthMeters: 15, phaseAssignment: 'L1' }
  ]);

  // --- GESTION DU CHARGEMENT DE LOGO MOBILE ---
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result); // Stockage sous forme de chaîne Base64 locale
      };
      reader.readAsDataURL(file);
    }
  };

  // --- SIMULATION DU PUSH USSD MOBILE MONEY ---
  const handleSimulatedPayment = (e) => {
    e.preventDefault();
    if (!phoneNumber) return;
    setIsPaying(true);
    
    // Simulation du délai réseau de la passerelle de paiement (ex: FedaPay / CinetPay)
    setTimeout(() => {
      setIsPaying(false);
      setIsUnlocked(true);
      alert(`✅ Paiement de 500 FCFA validé avec succès via ${paymentMethod} ! Votre devis officiel est débloqué.`);
    }, 2500);
  };

  // --- MOTEUR DE CALCULS TECHNIQUES ---
  const computations = useMemo(() => {
    const RHO_COPPER = 0.023;
    let powerL1 = 0, powerL2 = 0, powerL3 = 0;
    let requiredWires = { v2g15: 0, v2g25: 0, v2g40: 0, v2g60: 0, v2g10: 0 };
    let disjCounts = { 16: 0, 20: 0, 32: 0 };

    zones.forEach(z => {
      const pLights = z.lights * 40;
      const pOutlets = z.outlets * 150;
      const pAc = z.ac * 2200;
      const pHeavy = z.powerHeavy * 4000;
      const totalZonePower = pLights + pOutlets + pAc + pHeavy;

      if (networkType === 'TRI') {
        if (z.phaseAssignment === 'L1') powerL1 += totalZonePower;
        if (z.phaseAssignment === 'L2') powerL2 += totalZonePower;
        if (z.phaseAssignment === 'L3') powerL3 += totalZonePower;
      } else {
        powerL1 += totalZonePower;
      }

      let maxCircuitAmps = (pOutlets + pLights) / 230;
      let targetSection = 2.5;
      if (z.powerHeavy > 0 || z.ac > 1) { maxCircuitAmps = 4000 / 230; targetSection = 4.0; }

      const vDrop = (2 * RHO_COPPER * z.lengthMeters * maxCircuitAmps) / targetSection;
      const vDropPercent = (vDrop / 230) * 100;
      z.computedDrop = vDropPercent.toFixed(2);

      if (vDropPercent > 5.0) {
        targetSection = 6.0;
      }

      if (z.lights > 0) { requiredWires.v2g15 += z.lights * 10; disjCounts[16] += Math.ceil(z.lights / 8); }
      if (z.outlets > 0) { 
        if (targetSection === 2.5) requiredWires.v2g25 += z.outlets * 12;
        if (targetSection === 6.0) requiredWires.v2g60 += z.outlets * 12;
        disjCounts[20] += Math.ceil(z.outlets / 12); 
      }
      if (z.ac > 0) { requiredWires.v2g40 += z.ac * 25; disjCounts[20] += z.ac; }
      if (z.powerHeavy > 0) { requiredWires.v2g60 += z.powerHeavy * 30; disjCounts[32] += z.powerHeavy; }
    });

    const singleRodResistance = soilResistivity / 1.5;
    const requiredRods = Math.ceil(singleRodResistance / 80);
    const totalPowerGlobal = powerL1 + powerL2 + powerL3;
    const totalKva = Math.ceil((totalPowerGlobal / 0.8) / 1000);

    return { powerL1, powerL2, powerL3, requiredWires, disjCounts, requiredRods, totalKva };
  }, [zones, networkType, soilResistivity]);

  // --- COMPILATEUR FINANCIER ---
  const invoiceItems = useMemo(() => {
    const list = [];
    const { requiredWires, disjCounts, requiredRods } = computations;

    if (requiredWires.v2g15 > 0) list.push({ name: LOCAL_CATALOG.cables[0].name, qty: requiredWires.v2g15, price: LOCAL_CATALOG.cables[0].price });
    if (requiredWires.v2g25 > 0) list.push({ name: LOCAL_CATALOG.cables[1].name, qty: requiredWires.v2g25, price: LOCAL_CATALOG.cables[1].price });
    if (requiredWires.v2g40 > 0) list.push({ name: LOCAL_CATALOG.cables[2].name, qty: requiredWires.v2g40, price: LOCAL_CATALOG.cables[2].price });
    if (requiredWires.v2g60 > 0) list.push({ name: LOCAL_CATALOG.cables[3].name, qty: requiredWires.v2g60, price: LOCAL_CATALOG.cables[3].price });

    if (disjCounts[16] > 0) list.push({ name: LOCAL_CATALOG.protection.disj16.name, qty: disjCounts[16], price: LOCAL_CATALOG.protection.disj16.price });
    if (disjCounts[20] > 0) list.push({ name: LOCAL_CATALOG.protection.disj20.name, qty: disjCounts[20], price: LOCAL_CATALOG.protection.disj20.price });
    if (disjCounts[32] > 0) list.push({ name: LOCAL_CATALOG.protection.disj32.name, qty: LOCAL_CATALOG.protection.disj32.price });

    if (networkType === 'TRI') {
      list.push({ name: LOCAL_CATALOG.protection.diffTri.name, qty: 1, price: LOCAL_CATALOG.protection.diffTri.price });
    } else {
      list.push({ name: LOCAL_CATALOG.protection.diff40.name, qty: 1, price: LOCAL_CATALOG.protection.diff40.price });
    }

    list.push({ name: LOCAL_CATALOG.protection.earthRod.name, qty: requiredRods, price: LOCAL_CATALOG.protection.earthRod.price });
    return list;
  }, [computations, networkType]);

  const totalMaterial = invoiceItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const grandTotal = totalMaterial + Math.round(totalMaterial * 0.25);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased pb-12">
      
      {/* HEADER DE L'APPLICATION */}
      <header className="border-b border-slate-800 bg-slate-900/80 p-4 sticky top-0 z-40 print:hidden">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-amber-400 p-2 rounded-lg text-slate-950"><Icons.Zap /></div>
            <div>
              <h1 className="text-base font-black">VoltQuote Mobile</h1>
              <p className="text-[10px] text-slate-400">Générateur de devis conformes CEET</p>
            </div>
          </div>
          {isUnlocked && (
            <button onClick={() => window.print()} className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider">
              Imprimer / PDF
            </button>
          )}
        </div>
      </header>

      {/* CORE ESPACE DE TRAVAIL */}
      <main className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
        
        {/* PANNEAU DE CONFIGURATION (CACHÉ À L'IMPRESSION) */}
        <section className="lg:col-span-5 space-y-6 print:hidden">
          
          {/* PROFILE DE L'ÉLECTRICIEN ET LOGO */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Mon Identité Professionnelle</h2>
            
            <div className="space-y-2">
              <label className="text-[11px] text-slate-500 block">Nom de votre Entreprise / Électricien</label>
              <input type="text" value={artisanName} onChange={(e) => setArtisanName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white" />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] text-slate-500 block">Téléphone Portable</label>
              <input type="text" value={artisanPhone} onChange={(e) => setArtisanPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white" />
            </div>

            {/* Téléchargement de l'image (marche parfaitement sur smartphone) */}
            <div className="space-y-2">
              <label className="text-[11px] text-slate-500 block">Votre Logo d'Entreprise</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-700 text-amber-400">
                  <Icons.Upload />
                  <span>Choisir une image</span>
                  <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                </label>
                {logoUrl && <img src={logoUrl} alt="Aperçu logo" className="w-10 h-10 object-cover rounded border border-slate-700" />}
              </div>
            </div>
          </div>

          {/* PARAMÈTRES CHANTIER */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Informations du Chantier</h2>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setNetworkType('MONO')} className={`py-2 text-xs font-bold rounded-lg border ${networkType === 'MONO' ? 'bg-amber-400/10 border-amber-400 text-amber-400' : 'bg-slate-950 border-slate-800'}`}>Monophasé</button>
              <button onClick={() => setNetworkType('TRI')} className={`py-2 text-xs font-bold rounded-lg border ${networkType === 'TRI' ? 'bg-amber-400/10 border-amber-400 text-amber-400' : 'bg-slate-950 border-slate-800'}`}>Triphasé</button>
            </div>
            <select value={soilResistivity} onChange={(e) => setSoilResistivity(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white">
              {Object.entries(SOIL_TYPES).map(([k, v]) => <option key={k} value={v.resistivity}>{v.label}</option>)}
            </select>
          </div>

          {/* ÉDITEUR DES CIRCUITS / PIÈCES */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Départs & Pièces à câbler</h2>
            {zones.map(z => (
              <div key={z.id} className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2 text-xs">
                <div className="font-bold text-amber-400">{z.name} ({z.lengthMeters}m)</div>
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" placeholder="Prises" value={z.outlets} onChange={(e) => setZones(zones.map(i => i.id === z.id ? { ...i, outlets: parseInt(e.target.value) || 0 } : i))} className="bg-slate-900 border border-slate-800 rounded text-center p-1 text-white" />
                  <input type="number" placeholder="Lumières" value={z.lights} onChange={(e) => setZones(zones.map(i => i.id === z.id ? { ...i, lights: parseInt(e.target.value) || 0 } : i))} className="bg-slate-900 border border-slate-800 rounded text-center p-1 text-white" />
                  <input type="number" placeholder="Clim" value={z.ac} onChange={(e) => setZones(zones.map(i => i.id === z.id ? { ...i, ac: parseInt(e.target.value) || 0 } : i))} className="bg-slate-900 border border-slate-800 rounded text-center p-1 text-white" />
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* FACTURE / DEVIS TECHNIQUE (SÉCURISÉ PAR LE PAYWALL) */}
        <section className="lg:col-span-7 relative">
          
          {/* PASSERELLE DE PAIEMENT INÉDITE (PAYWALL SIMULÉ) */}
          {!isUnlocked && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-30 rounded-xl flex flex-col justify-center items-center p-6 text-center print:hidden border-2 border-dashed border-amber-400/30">
              <div className="bg-gradient-to-tr from-amber-400 to-amber-600 p-4 rounded-full text-slate-950 mb-4 shadow-xl">
                <Icons.Lock />
              </div>
              <h3 className="text-lg font-black text-white">Édition Finale Verrouillée</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 mb-6">
                Vos calculs physiques NF C 15-100 sont prêts. Pour débloquer l'export PDF propre avec votre logo personnalisé pour votre client, validez les frais de traitement.
              </p>

              {/* Formulaire Mobile Money */}
              <form onSubmit={handleSimulatedPayment} className="w-full max-w-sm bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-4 text-left">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-slate-300">Frais d'activation :</span>
                  <span className="text-sm font-mono font-black text-amber-400">500 FCFA</span>
                </div>

                {/* Choix de l'opérateur local */}
                <div className="grid grid-cols-3 gap-2">
                  {['TMONEY', 'FLOOZ', 'WAVE'].map(method => (
                    <button type="button" key={method} onClick={() => setPaymentMethod(method)} className={`py-1.5 rounded text-[10px] font-black tracking-wider transition-all border ${paymentMethod === method ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-400 border-slate-800'}`}>
                      {method}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">Numéro de compte bénéficiaire</label>
                  <input type="tel" required placeholder="Ex: 90 12 34 56" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-white font-mono placeholder:text-slate-700" />
                </div>

                <button type="submit" disabled={isPaying} className="w-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 py-2.5 rounded-lg font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex justify-center items-center gap-2 shadow-lg">
                  {isPaying ? (
                    <span className="flex items-center gap-2 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping"></span>
                      Attente validation USSD...
                    </span>
                  ) : `Payer 500 FCFA`}
                </button>
              </form>
            </div>
          )}

          {/* FICHE DE DEVIS PHYSIQUE ÉLECTRIQUE */}
          <div className="bg-white text-slate-900 rounded-xl p-6 shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0">
            
            {/* HAUT DE PAGE DYNAMIQUE AVEC LOGO DE L'ARTISAN */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo Artisan" className="w-14 h-14 object-contain border border-slate-200 p-1 rounded" />
                ) : (
                  <div className="w-12 h-12 bg-slate-100 flex items-center justify-center border text-[10px] text-slate-400 rounded font-bold italic">No Logo</div>
                )}
                <div>
                  <h3 className="text-sm font-black tracking-tight text-slate-900 uppercase">{artisanName}</h3>
                  <p className="text-[10px] text-slate-500 font-bold">Contact expert : {artisanPhone}</p>
                </div>
              </div>
              <div className="text-right text-xs">
                <span className="bg-slate-900 text-white px-2 py-0.5 font-bold text-[9px] tracking-widest print:bg-black">DEVIS ESTIMATIF</span>
                <p className="font-mono font-bold mt-1 text-slate-900">N° DEV-2026-041</p>
              </div>
            </div>

            {/* ADRESSAGES */}
            <div className="grid grid-cols-2 gap-4 my-4 text-xs bg-slate-50 p-3 rounded border border-slate-200/50">
              <div>
                <span className="text-slate-400 block text-[8px] uppercase font-black tracking-wider">Ouvrage & Client</span>
                <p className="font-bold text-slate-800">{clientName}</p>
                <p className="text-[10px] text-slate-500">{projectLocation}</p>
              </div>
              <div>
                <span className="text-slate-400 block text-[8px] uppercase font-black tracking-wider">Réseau d'Alimentation</span>
                <p className="font-mono font-bold text-slate-800">{networkType === 'TRI' ? 'Triphasé 400V (3P+N)' : 'Monophasé 230V'}</p>
                <p className="text-[10px] text-slate-500 font-mono">Puissance calibrée : {computations.totalKva} kVA</p>
              </div>
            </div>

            {/* TABLEAU DES FOURNITURES ÉLECTRIQUES SÉLECTIONNÉES */}
            <div className="mt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-400 text-[9px] uppercase font-mono tracking-widest">
                    <th className="py-1.5 font-bold">Matériel calibré selon normes</th>
                    <th className="py-1.5 text-center w-12">Qté</th>
                    <th className="py-1.5 text-right w-20">P.U (FCFA)</th>
                    <th className="py-1.5 text-right w-24">Total (FCFA)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {invoiceItems.map((item, idx) => (
                    <tr key={idx} className="text-slate-800">
                      <td className="py-1.5 font-medium text-slate-900">{item.name}</td>
                      <td className="py-1.5 text-center font-mono">{item.qty}</td>
                      <td className="py-1.5 text-right font-mono">{item.price.toLocaleString()}</td>
                      <td className="py-1.5 text-right font-mono font-bold text-slate-900">{(item.price * item.qty).toLocaleString()}</td>
                    </tr>
                  ))}
                  
                  {/* CALCUL TOTALS */}
                  <tr className="bg-slate-50 font-black text-slate-900">
                    <td colSpan="3" className="py-2 text-right uppercase text-[9px] tracking-wider">Sous-total Matériel :</td>
                    <td className="py-2 text-right font-mono">{totalMaterial.toLocaleString()}</td>
                  </tr>
                  <tr className="text-slate-500 text-[10px]">
                    <td colSpan="3" className="py-1 text-right">Main d'œuvre technique et de pose sécurisée (25%) :</td>
                    <td className="py-1 text-right font-mono text-slate-900">{(Math.round(totalMaterial * 0.25)).toLocaleString()}</td>
                  </tr>
                  <tr className="bg-slate-900 text-white font-black text-xs print:bg-black">
                    <td colSpan="3" className="py-2 text-right uppercase px-2">Montant Global Net (FCFA) :</td>
                    <td className="py-2 text-right font-mono px-2">{grandTotal.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>

              <p className="text-[8px] text-slate-400 mt-6 italic leading-relaxed border-t pt-2">
                Note réglementaire : Ce document quantifie les besoins physiques de protection et de distribution pour l'infrastructure citée. Les sections des lignes intègrent les calculs de compensation de la perte de charge ratiométrique en ligne.
              </p>
            </div>

          </div>

        </section>

      </main>

      {/* SYSTÈME D'IMPRESSION PRO */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background: white !important; color: black !important; }
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:p-0 { padding: 0 !important; }
        }
      `}} />

    </div>
  );
}
