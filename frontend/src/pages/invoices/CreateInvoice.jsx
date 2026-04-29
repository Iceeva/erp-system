import { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import API from "../../services/api";

export default function CreateInvoice() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [showClientSearch, setShowClientSearch] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductIndex, setSelectedProductIndex] = useState(null);

  const [invoice, setInvoice] = useState({
    number: "",
    client: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      country: "Bénin"
    },
    items: [],
    notes: "",
    terms: "Paiement dû à réception de la facture. Des pénalités de retard de 5% par mois seront appliquées.",
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: "draft"
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadClients();
    loadProducts();
    if (isEditing) loadInvoice();
  }, [id]);

  const loadClients = async () => {
    try {
      const res = await API.get("/clients");
      setClients(res.data);
    } catch (err) {
      // Silencieux, on peut créer un nouveau client manuellement
    }
  };

  const loadProducts = async () => {
    try {
      const res = await API.get("/stock?status=ok");
      setProducts(res.data.filter(p => p.quantity > 0));
    } catch (err) {
      // Silencieux
    }
  };

  const loadInvoice = async () => {
    try {
      const res = await API.get(`/invoices/${id}`);
      setInvoice(res.data);
    } catch (err) {
      toast.error("Erreur lors du chargement de la facture");
      navigate("/invoices");
    }
  };

  const handleAddItem = () => {
    setInvoice({
      ...invoice,
      items: [
        ...invoice.items,
        {
          id: Date.now(),
          name: "",
          description: "",
          quantity: 1,
          price: 0,
          unit: "pièce"
        }
      ]
    });
  };

  const handleRemoveItem = (index) => {
    const newItems = invoice.items.filter((_, i) => i !== index);
    setInvoice({ ...invoice, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoice.items];
    newItems[index] = {
      ...newItems[index],
      [field]: field === "quantity" || field === "price" ? Number(value) : value
    };
    setInvoice({ ...invoice, items: newItems });
  };

  const handleSelectProduct = (product) => {
    if (selectedProductIndex !== null) {
      const newItems = [...invoice.items];
      newItems[selectedProductIndex] = {
        ...newItems[selectedProductIndex],
        name: product.name,
        description: product.description || product.name,
        price: product.price,
        unit: product.unit || "pièce"
      };
      setInvoice({ ...invoice, items: newItems });
      setSelectedProductIndex(null);
      setShowProductSearch(false);
      setProductSearch("");
    }
  };

  const handleSelectClient = (client) => {
    setInvoice({
      ...invoice,
      client: {
        name: client.name,
        email: client.email || "",
        phone: client.phone || "",
        address: client.address || "",
        city: client.city || "",
        country: client.country || "Bénin"
      }
    });
    setShowClientSearch(false);
    setClientSearch("");
  };

  const calculateSubtotal = () => {
    return invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.18; // TVA 18%
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const validateForm = () => {
    const newErrors = {};

    if (!invoice.client.name.trim()) {
      newErrors.clientName = "Le nom du client est requis";
    }

    if (invoice.items.length === 0) {
      newErrors.items = "Ajoutez au moins un article";
    }

    invoice.items.forEach((item, index) => {
      if (!item.name.trim()) {
        newErrors[`item_${index}_name`] = "Nom requis";
      }
      if (item.quantity <= 0) {
        newErrors[`item_${index}_quantity`] = "Quantité invalide";
      }
      if (item.price < 0) {
        newErrors[`item_${index}_price`] = "Prix invalide";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (status = "pending") => {
    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs avant de continuer");
      return;
    }

    setLoading(true);

    const invoiceData = {
      ...invoice,
      status,
      subtotal: calculateSubtotal(),
      tax: calculateTax(),
      total: calculateTotal()
    };

    try {
      if (isEditing) {
        await API.patch(`/invoices/${id}`, invoiceData);
        toast.success("Facture mise à jour avec succès");
      } else {
        await API.post("/invoices", invoiceData);
        toast.success("Facture créée avec succès");
      }
      navigate("/invoices");
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button
            onClick={() => navigate("/invoices")}
            className="btn btn-outline-secondary btn-sm mb-2"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Retour aux factures
          </button>
          <h1 className="text-3xl font-bold">
            <i className="bi bi-receipt-cutoff me-3 text-blue-500"></i>
            {isEditing ? "Modifier la facture" : "Nouvelle facture"}
          </h1>
        </div>
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={() => handleSave("draft")}
                disabled={loading}
                className="btn btn-outline-secondary"
              >
                <i className="bi bi-save me-2"></i>
                Brouillon
              </button>
              <button
                onClick={() => handleSave("pending")}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? (
                  <><div className="spinner-border spinner-border-sm me-2"></div>Enregistrement...</>
                ) : (
                  <><i className="bi bi-check-lg me-2"></i>Mettre à jour</>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleSave("draft")}
                disabled={loading}
                className="btn btn-outline-secondary"
              >
                <i className="bi bi-file-earmark me-2"></i>
                Enregistrer brouillon
              </button>
              <button
                onClick={() => handleSave("pending")}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? (
                  <><div className="spinner-border spinner-border-sm me-2"></div>Création...</>
                ) : (
                  <><i className="bi bi-send me-2"></i>Créer la facture</>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">
              <i className="bi bi-person me-2 text-blue-500"></i>
              Informations client
            </h3>

            <div className="relative mb-4">
              <label className="form-label">Rechercher un client existant</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Rechercher par nom ou email..."
                  value={clientSearch}
                  onChange={(e) => { setClientSearch(e.target.value); setShowClientSearch(true); }}
                  onFocus={() => setShowClientSearch(true)}
                />
              </div>
              {showClientSearch && clientSearch.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {clients
                    .filter(c => 
                      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
                      c.email?.toLowerCase().includes(clientSearch.toLowerCase())
                    )
                    .map(client => (
                      <button
                        key={client.id}
                        onClick={() => handleSelectClient(client)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center gap-3"
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <i className="bi bi-building text-blue-600"></i>
                        </div>
                        <div>
                          <p className="font-medium">{client.name}</p>
                          <p className="text-sm text-gray-500">{client.email}</p>
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="form-label">Nom du client / Entreprise *</label>
                <input
                  type="text"
                  className={`form-control ${errors.clientName ? "is-invalid" : ""}`}
                  value={invoice.client.name}
                  onChange={(e) => {
                    setInvoice({
                      ...invoice,
                      client: { ...invoice.client, name: e.target.value }
                    });
                    setErrors({ ...errors, clientName: "" });
                  }}
                  placeholder="Nom complet ou raison sociale"
                />
                {errors.clientName && <div className="invalid-feedback">{errors.clientName}</div>}
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={invoice.client.email}
                  onChange={(e) => setInvoice({
                    ...invoice,
                    client: { ...invoice.client, email: e.target.value }
                  })}
                  placeholder="client@exemple.com"
                />
              </div>
              <div>
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={invoice.client.phone}
                  onChange={(e) => setInvoice({
                    ...invoice,
                    client: { ...invoice.client, phone: e.target.value }
                  })}
                  placeholder="+229 01 XX XX XX XX"
                />
              </div>
              <div className="col-span-2">
                <label className="form-label">Adresse</label>
                <input
                  type="text"
                  className="form-control"
                  value={invoice.client.address}
                  onChange={(e) => setInvoice({
                    ...invoice,
                    client: { ...invoice.client, address: e.target.value }
                  })}
                  placeholder="Adresse complète"
                />
              </div>
              <div>
                <label className="form-label">Ville</label>
                <input
                  type="text"
                  className="form-control"
                  value={invoice.client.city}
                  onChange={(e) => setInvoice({
                    ...invoice,
                    client: { ...invoice.client, city: e.target.value }
                  })}
                  placeholder="Cotonou"
                />
              </div>
              <div>
                <label className="form-label">Pays</label>
                <input
                  type="text"
                  className="form-control"
                  value={invoice.client.country}
                  onChange={(e) => setInvoice({
                    ...invoice,
                    client: { ...invoice.client, country: e.target.value }
                  })}
                  placeholder="Bénin"
                />
              </div>
            </div>
          </div>

          {/* Articles */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                <i className="bi bi-cart me-2 text-green-500"></i>
                Articles / Services
              </h3>
              <div className="flex gap-2">
                <div className="relative">
                  <button
                    onClick={() => setShowProductSearch(!showProductSearch)}
                    className="btn btn-outline-secondary btn-sm"
                  >
                    <i className="bi bi-box-seam me-1"></i>
                    Produits
                  </button>
                  {showProductSearch && (
                    <div className="absolute right-0 z-10 mt-1 w-64 bg-white dark:bg-gray-700 border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      <div className="p-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Rechercher..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          autoFocus
                        />
                      </div>
                      {products
                        .filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
                        .map(product => (
                          <button
                            key={product.id}
                            onClick={() => handleSelectProduct(product)}
                            className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-600 flex justify-between"
                          >
                            <span>{product.name}</span>
                            <span className="text-gray-500">{formatCurrency(product.price)}</span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
                <button onClick={handleAddItem} className="btn btn-primary btn-sm">
                  <i className="bi bi-plus-lg me-1"></i>
                  Ajouter une ligne
                </button>
              </div>
            </div>

            {errors.items && (
              <div className="alert alert-danger py-2 mb-3">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {errors.items}
              </div>
            )}

            {invoice.items.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed rounded-xl">
                <i className="bi bi-cart-plus text-4xl text-gray-400 mb-3 block"></i>
                <p className="text-gray-500 mb-2">Aucun article ajouté</p>
                <button onClick={handleAddItem} className="btn btn-primary">
                  <i className="bi bi-plus-lg me-2"></i>
                  Ajouter un article
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {invoice.items.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 relative group"
                    onClick={() => {
                      setSelectedProductIndex(index);
                      setShowProductSearch(true);
                    }}
                  >
                    <div className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-5">
                        <label className="form-label text-xs">Article / Service</label>
                        <input
                          type="text"
                          className={`form-control form-control-sm ${errors[`item_${index}_name`] ? "is-invalid" : ""}`}
                          value={item.name}
                          onChange={(e) => handleItemChange(index, "name", e.target.value)}
                          placeholder="Nom de l'article"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="form-label text-xs">Quantité</label>
                        <input
                          type="number"
                          className={`form-control form-control-sm ${errors[`item_${index}_quantity`] ? "is-invalid" : ""}`}
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                          min="1"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="form-label text-xs">Prix unitaire</label>
                        <input
                          type="number"
                          className={`form-control form-control-sm ${errors[`item_${index}_price`] ? "is-invalid" : ""}`}
                          value={item.price}
                          onChange={(e) => handleItemChange(index, "price", e.target.value)}
                          min="0"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="form-label text-xs">Total</label>
                        <div className="form-control form-control-sm bg-white dark:bg-gray-800 font-medium">
                          {formatCurrency(item.quantity * item.price)}
                        </div>
                      </div>
                      <div className="col-span-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemoveItem(index); }}
                          className="btn btn-sm btn-outline-danger w-100"
                          title="Supprimer"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRemoveItem(index); }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full hidden group-hover:flex items-center justify-center"
                    >
                      <i className="bi bi-x text-sm"></i>
                    </button>
                  </div>
                ))}

                <button
                  onClick={handleAddItem}
                  className="w-full py-3 border-2 border-dashed rounded-xl text-gray-500 hover:text-blue-600 hover:border-blue-500 transition-colors"
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Ajouter une autre ligne
                </button>
              </div>
            )}
          </div>

          {/* Notes & Conditions */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">
              <i className="bi bi-pencil me-2 text-purple-500"></i>
              Notes & Conditions
            </h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Notes (visible sur la facture)</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={invoice.notes}
                  onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })}
                  placeholder="Notes additionnelles pour le client..."
                />
              </div>
              <div>
                <label className="form-label">Conditions de paiement</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={invoice.terms}
                  onChange={(e) => setInvoice({ ...invoice, terms: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Date d'échéance</label>
                <input
                  type="date"
                  className="form-control w-auto"
                  value={invoice.dueDate}
                  onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Résumé */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm sticky top-6">
            <h3 className="text-lg font-semibold mb-6">
              <i className="bi bi-calculator me-2 text-indigo-500"></i>
              Résumé
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Sous-total</span>
                <span className="font-medium">{formatCurrency(calculateSubtotal())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">TVA (18%)</span>
                <span className="font-medium">{formatCurrency(calculateTax())}</span>
              </div>
              <div className="flex justify-between border-t pt-3">
                <span className="text-lg font-bold">Total TTC</span>
                <span className="text-xl font-bold text-green-600">
                  {formatCurrency(calculateTotal())}
                </span>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                <i className="bi bi-info-circle me-1"></i>
                Montant en FCFA
              </div>
            </div>

            <div className="mt-6 pt-6 border-t space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <i className="bi bi-person text-gray-500"></i>
                <span className="text-gray-500">Créé par :</span>
                <span className="font-medium">{user.firstName} {user.lastName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <i className="bi bi-calendar3 text-gray-500"></i>
                <span className="text-gray-500">Date :</span>
                <span className="font-medium">
                  {new Date().toLocaleDateString("fr-FR")}
                </span>
              </div>
              {invoice.dueDate && (
                <div className="flex items-center gap-2 text-sm">
                  <i className="bi bi-hourglass-split text-gray-500"></i>
                  <span className="text-gray-500">Échéance :</span>
                  <span className="font-medium">
                    {new Date(invoice.dueDate).toLocaleDateString("fr-FR")}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6">
              <button
                onClick={() => handleSave("pending")}
                disabled={loading || invoice.items.length === 0}
                className="btn btn-primary w-100 btn-lg"
              >
                {loading ? (
                  <><div className="spinner-border spinner-border-sm me-2"></div>Création...</>
                ) : (
                  <><i className="bi bi-send me-2"></i>
                  {isEditing ? "Mettre à jour" : "Créer la facture"}</>
                )}
              </button>
              <button
                onClick={() => handleSave("draft")}
                disabled={loading}
                className="btn btn-outline-secondary w-100 mt-2"
              >
                <i className="bi bi-file-earmark me-2"></i>
                Enregistrer comme brouillon
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}