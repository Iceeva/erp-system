import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import API from "../../services/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import * as XLSX from 'xlsx';

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4"];

export default function Reports() {
  const { user } = useContext(AuthContext);
  const [activeReport, setActiveReport] = useState("financial");
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [reportData, setReportData] = useState(null);
  const [kpis, setKpis] = useState({});

  useEffect(() => {
    loadReportData();
  }, [activeReport, dateRange]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });

      const res = await API.get(`/analytics/reports/${activeReport}?${params.toString()}`);
      setReportData(res.data.data);
      setKpis(res.data.kpis || {});
    } catch (err) {
      console.error("❌ Données load error:", err);
      // Afficher le message exact de l'API
      const message =
        err.response?.data?.error ||
        err.message ||
        "Erreur lors du chargement des données";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    if (!reportData) return;

    let ws;
    switch (activeReport) {
      case "financial":
        ws = XLSX.utils.json_to_sheet(reportData.revenueByMonth?.map(item => ({
          "Mois": item.month,
          "Revenus (FCFA)": item.revenue,
          "Dépenses (FCFA)": item.expenses,
          "Profit (FCFA)": item.profit
        })) || []);
        break;
      case "hr":
        ws = XLSX.utils.json_to_sheet(reportData.employeesByDepartment?.map(item => ({
          "Département": item.name,
          "Nombre d'employés": item.value
        })) || []);
        break;
      case "stock":
        ws = XLSX.utils.json_to_sheet(reportData.stockMovements?.map(item => ({
          "Produit": item.product,
          "Type": item.type,
          "Quantité": item.quantity,
          "Date": item.date
        })) || []);
        break;
      default:
        ws = XLSX.utils.json_to_sheet([]);
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Rapport ${activeReport}`);
    XLSX.writeFile(wb, `rapport_${activeReport}_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success("Export Excel réussi");
  };

  const exportToCSV = () => {
    if (!reportData) return;

    let csv = "";
    switch (activeReport) {
      case "financial":
        csv = "Mois,Revenus,Dépenses,Profit\n";
        reportData.revenueByMonth?.forEach(item => {
          csv += `${item.month},${item.revenue},${item.expenses},${item.profit}\n`;
        });
        break;
      case "hr":
        csv = "Département,Nombre d'employés\n";
        reportData.employeesByDepartment?.forEach(item => {
          csv += `${item.name},${item.value}\n`;
        });
        break;
    }

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport_${activeReport}.csv`;
    a.click();
    toast.success("Export CSV réussi");
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(value);
  };

  const reports = [
    {
      id: "financial",
      label: "Finances",
      icon: "bi-graph-up-arrow",
      color: "from-blue-500 to-blue-600",
      description: "Revenus, dépenses et profits"
    },
    {
      id: "hr",
      label: "Ressources Humaines",
      icon: "bi-people-fill",
      color: "from-purple-500 to-purple-600",
      description: "Effectifs et répartition"
    },
    {
      id: "stock",
      label: "Stock & Inventaire",
      icon: "bi-box-seam-fill",
      color: "from-orange-500 to-orange-600",
      description: "Mouvements et valeurs"
    },
    {
      id: "sales",
      label: "Ventes",
      icon: "bi-cart-fill",
      color: "from-green-500 to-green-600",
      description: "Performance commerciale"
    }
  ];

  // Données simulées pour la démo si l'API n'est pas connectée
  const demoData = {
    financial: {
      revenueByMonth: [
        { month: "Jan", revenue: 2500000, expenses: 1800000, profit: 700000 },
        { month: "Fév", revenue: 2800000, expenses: 1900000, profit: 900000 },
        { month: "Mar", revenue: 3200000, expenses: 2100000, profit: 1100000 },
        { month: "Avr", revenue: 2900000, expenses: 2000000, profit: 900000 },
        { month: "Mai", revenue: 3500000, expenses: 2200000, profit: 1300000 },
        { month: "Juin", revenue: 3800000, expenses: 2400000, profit: 1400000 },
        { month: "Juil", revenue: 4100000, expenses: 2500000, profit: 1600000 },
        { month: "Aoû", revenue: 3900000, expenses: 2400000, profit: 1500000 },
        { month: "Sep", revenue: 4300000, expenses: 2600000, profit: 1700000 },
        { month: "Oct", revenue: 4600000, expenses: 2800000, profit: 1800000 },
        { month: "Nov", revenue: 5000000, expenses: 3000000, profit: 2000000 },
        { month: "Déc", revenue: 5500000, expenses: 3200000, profit: 2300000 }
      ],
      expensesByCategory: [
        { name: "Salaires", value: 45 },
        { name: "Fournitures", value: 20 },
        { name: "Loyer", value: 15 },
        { name: "Marketing", value: 12 },
        { name: "Autres", value: 8 }
      ]
    },
    hr: {
      employeesByDepartment: [
        { name: "Commercial", value: 35 },
        { name: "Marketing", value: 25 },
        { name: "IT", value: 20 },
        { name: "RH", value: 10 },
        { name: "Finance", value: 10 }
      ],
      headcountEvolution: [
        { month: "Jan", count: 85 },
        { month: "Mar", count: 90 },
        { month: "Mai", count: 95 },
        { month: "Juil", count: 98 },
        { month: "Sep", count: 100 },
        { month: "Nov", count: 105 }
      ]
    },
    stock: {
      stockValueByCategory: [
        { name: "Informatique", value: 5000000 },
        { name: "Mobilier", value: 3000000 },
        { name: "Fournitures", value: 1500000 },
        { name: "Équipement", value: 2500000 }
      ],
      stockMovements: []
    },
    sales: {
      salesByMonth: [
        { month: "Jan", ventes: 45 },
        { month: "Fév", ventes: 52 },
        { month: "Mar", ventes: 61 },
        { month: "Avr", ventes: 55 },
        { month: "Mai", ventes: 67 },
        { month: "Juin", ventes: 72 }
      ]
    }
  };

  const currentData = reportData || demoData[activeReport] || {};
  const currentKpis = Object.keys(kpis).length > 0 ? kpis : {
    financial: {
      totalRevenue: 46200000,
      totalExpenses: 29200000,
      totalProfit: 17000000,
      profitMargin: 36.8,
      averageRevenue: 3850000,
      growth: 15.2
    },
    hr: {
      totalEmployees: 105,
      activeEmployees: 98,
      newHires: 12,
      turnover: 5.2,
      averageSalary: 350000,
      departmentsCount: 5
    },
    stock: {
      totalProducts: 250,
      totalValue: 12000000,
      lowStockItems: 8,
      outOfStock: 3,
      averageValue: 48000,
      movementsThisMonth: 45
    },
    sales: {
      totalSales: 352,
      averageSales: 58.7,
      conversionRate: 24.5,
      topProduct: "Service Premium",
      topClient: "Entreprise ABC"
    }
  }[activeReport] || {};

  const renderFinancialReport = () => (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard title="Revenus totaux" value={formatCurrency(currentKpis.totalRevenue)} icon="bi-cash-stack" color="green" />
        <KpiCard title="Dépenses" value={formatCurrency(currentKpis.totalExpenses)} icon="bi-cart" color="red" />
        <KpiCard title="Profit net" value={formatCurrency(currentKpis.totalProfit)} icon="bi-graph-up" color="blue" />
        <KpiCard title="Marge" value={`${currentKpis.profitMargin}%`} icon="bi-percent" color="purple" />
        <KpiCard title="Revenu moyen" value={formatCurrency(currentKpis.averageRevenue)} icon="bi-calculator" color="orange" />
        <KpiCard title="Croissance" value={`+${currentKpis.growth}%`} icon="bi-arrow-up-circle" color="green" />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            <i className="bi bi-graph-up me-2 text-blue-500"></i>
            Revenus vs Dépenses mensuels
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={currentData.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="revenue" name="Revenus" fill="#10b981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expenses" name="Dépenses" fill="#ef4444" radius={[8, 8, 0, 0]} />
              <Bar dataKey="profit" name="Profit" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            <i className="bi bi-pie-chart me-2 text-purple-500"></i>
            Répartition des dépenses
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={currentData.expensesByCategory}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {currentData.expensesByCategory?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tableau récapitulatif */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-x-auto">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold">
            <i className="bi bi-table me-2 text-gray-500"></i>
            Détail mensuel
          </h3>
        </div>
        <table className="table mb-0">
          <thead>
            <tr>
              <th>Mois</th>
              <th className="text-end">Revenus</th>
              <th className="text-end">Dépenses</th>
              <th className="text-end">Profit</th>
              <th className="text-end">Marge</th>
              <th>Tendance</th>
            </tr>
          </thead>
          <tbody>
            {currentData.revenueByMonth?.map((item, i) => {
              const margin = item.revenue > 0 ? ((item.profit / item.revenue) * 100).toFixed(1) : 0;
              const prevProfit = i > 0 ? currentData.revenueByMonth[i - 1].profit : item.profit;
              const trend = prevProfit > 0 ? ((item.profit - prevProfit) / prevProfit * 100).toFixed(1) : 0;

              return (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="font-medium">{item.month}</td>
                  <td className="text-end text-green-600">{formatCurrency(item.revenue)}</td>
                  <td className="text-end text-red-600">{formatCurrency(item.expenses)}</td>
                  <td className="text-end font-semibold">{formatCurrency(item.profit)}</td>
                  <td className="text-end">{margin}%</td>
                  <td>
                    <span className={`badge ${trend >= 0 ? "bg-success" : "bg-danger"}`}>
                      <i className={`bi bi-arrow-${trend >= 0 ? "up" : "down"} me-1`}></i>
                      {Math.abs(trend)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-50 dark:bg-gray-900 font-bold">
            <tr>
              <td>Total</td>
              <td className="text-end text-green-600">{formatCurrency(currentKpis.totalRevenue)}</td>
              <td className="text-end text-red-600">{formatCurrency(currentKpis.totalExpenses)}</td>
              <td className="text-end">{formatCurrency(currentKpis.totalProfit)}</td>
              <td className="text-end">{currentKpis.profitMargin}%</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );

  const renderHRReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard title="Total employés" value={currentKpis.totalEmployees} icon="bi-people" color="blue" />
        <KpiCard title="Actifs" value={currentKpis.activeEmployees} icon="bi-person-check" color="green" />
        <KpiCard title="Nouveaux" value={currentKpis.newHires} icon="bi-person-plus" color="purple" />
        <KpiCard title="Turnover" value={`${currentKpis.turnover}%`} icon="bi-arrow-repeat" color="orange" />
        <KpiCard title="Salaire moyen" value={formatCurrency(currentKpis.averageSalary)} icon="bi-cash" color="blue" />
        <KpiCard title="Départements" value={currentKpis.departmentsCount} icon="bi-diagram-3" color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            <i className="bi bi-pie-chart me-2 text-purple-500"></i>
            Répartition par département
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={currentData.employeesByDepartment}
                cx="50%"
                cy="50%"
                outerRadius={120}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {currentData.employeesByDepartment?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            <i className="bi bi-graph-up me-2 text-green-500"></i>
            Évolution des effectifs
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={currentData.headcountEvolution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="Employés"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderStockReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard title="Total produits" value={currentKpis.totalProducts} icon="bi-box-seam" color="blue" />
        <KpiCard title="Valeur stock" value={formatCurrency(currentKpis.totalValue)} icon="bi-cash-stack" color="green" />
        <KpiCard title="Stock faible" value={currentKpis.lowStockItems} icon="bi-exclamation-triangle" color="orange" />
        <KpiCard title="Rupture" value={currentKpis.outOfStock} icon="bi-x-circle" color="red" />
        <KpiCard title="Valeur moyenne" value={formatCurrency(currentKpis.averageValue)} icon="bi-calculator" color="purple" />
        <KpiCard title="Mouvements" value={currentKpis.movementsThisMonth} icon="bi-arrow-left-right" color="indigo" />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">
          <i className="bi bi-bar-chart me-2 text-orange-500"></i>
          Valeur du stock par catégorie
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={currentData.stockValueByCategory} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
            <YAxis type="category" dataKey="name" width={120} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar dataKey="value" name="Valeur" fill="#f59e0b" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderSalesReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard title="Ventes totales" value={currentKpis.totalSales} icon="bi-cart-check" color="green" />
        <KpiCard title="Moyenne/mois" value={currentKpis.averageSales} icon="bi-graph-up" color="blue" />
        <KpiCard title="Conversion" value={`${currentKpis.conversionRate}%`} icon="bi-percent" color="purple" />
        <KpiCard title="Top produit" value={currentKpis.topProduct} icon="bi-star" color="orange" />
        <KpiCard title="Top client" value={currentKpis.topClient} icon="bi-building" color="indigo" />
        <KpiCard title="Panier moyen" value={formatCurrency(125000)} icon="bi-basket" color="pink" />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">
          <i className="bi bi-graph-up me-2 text-green-500"></i>
          Évolution des ventes
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={currentData.salesByMonth}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="ventes"
              name="Nombre de ventes"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 6, fill: "#10b981" }}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="p-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            <i className="bi bi-graph-up-arrow me-3 text-indigo-500"></i>
            Rapports & Analytics
          </h1>
          <p className="text-gray-500 mt-1">
            Analysez les performances de votre entreprise
          </p>
        </div>

        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Du</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Au</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportToExcel}
              className="btn btn-outline-success btn-sm"
              title="Export Excel"
            >
              <i className="bi bi-file-earmark-excel me-1"></i>
              Excel
            </button>
            <button
              onClick={exportToCSV}
              className="btn btn-outline-info btn-sm"
              title="Export CSV"
            >
              <i className="bi bi-filetype-csv me-1"></i>
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Sélection du rapport */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {reports.map(report => (
          <button
            key={report.id}
            onClick={() => setActiveReport(report.id)}
            className={`relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:scale-105 ${activeReport === report.id
                ? "bg-white dark:bg-gray-800 shadow-lg ring-2 ring-indigo-500"
                : "bg-white/50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800"
              }`}
          >
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${report.color} opacity-10 rounded-bl-full`}></div>
            <i className={`bi ${report.icon} text-3xl ${activeReport === report.id ? "text-indigo-500" : "text-gray-400"
              }`}></i>
            <h3 className="font-semibold mt-3">{report.label}</h3>
            <p className="text-sm text-gray-500 mt-1">{report.description}</p>
          </button>
        ))}
      </div>

      {/* Contenu du rapport */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-gray-500">Chargement des données...</p>
          </div>
        </div>
      ) : (
        <>
          {activeReport === "financial" && renderFinancialReport()}
          {activeReport === "hr" && renderHRReport()}
          {activeReport === "stock" && renderStockReport()}
          {activeReport === "sales" && renderSalesReport()}
        </>
      )}
    </div>
  );
}

function KpiCard({ title, value, icon, color }) {
  const colorClasses = {
    blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 border-blue-200 dark:border-blue-800",
    green: "bg-green-50 dark:bg-green-900/20 text-green-600 border-green-200 dark:border-green-800",
    red: "bg-red-50 dark:bg-red-900/20 text-red-600 border-red-200 dark:border-red-800",
    orange: "bg-orange-50 dark:bg-orange-900/20 text-orange-600 border-orange-200 dark:border-orange-800",
    purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600 border-purple-200 dark:border-purple-800",
    indigo: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 border-indigo-200 dark:border-indigo-800",
    pink: "bg-pink-50 dark:bg-pink-900/20 text-pink-600 border-pink-200 dark:border-pink-800"
  };

  return (
    <div className={`rounded-xl p-4 border ${colorClasses[color]} transition-transform hover:scale-105`}>
      <div className="flex items-center gap-2 mb-2">
        <i className={`bi ${icon}`}></i>
        <span className="text-xs font-medium uppercase tracking-wider">{title}</span>
      </div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}