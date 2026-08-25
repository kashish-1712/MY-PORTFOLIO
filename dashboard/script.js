let salesChart = null;
let distributionChart = null;
let allOrders = [];

const elements = {
    totalSales: document.getElementById("totalSales"),
    totalBookings: document.getElementById("totalBookings"),
    totalCustomers: document.getElementById("totalCustomers"),
    averageSale: document.getElementById("averageSale"),
    salesStatus: document.getElementById("salesStatus"),
    loadingMessage: document.getElementById("loadingMessage"),
    errorMessage: document.getElementById("errorMessage"),
    emptyMessage: document.getElementById("emptyMessage"),
    tableHeader: document.getElementById("tableHeader"),
    tableBody: document.getElementById("tableBody"),
    refreshButton: document.getElementById("refreshButton")
};

function showState(state) {
    elements.loadingMessage.style.display = state === "loading" ? "block" : "none";
    elements.errorMessage.style.display = state === "error" ? "block" : "none";
    elements.emptyMessage.style.display = state === "empty" ? "block" : "none";
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}

function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(Number(value) || 0);
}

function getNetSale(order) {
    const amount = Number(order.amount) || 0;
    const discount = Number(order.discount_amount) || 0;
    return amount - discount;
}

async function fetchOrders() {
    const pageSize = 1000;
    let from = 0;
    let orders = [];

    while (true) {
        const response = await fetch(
            `${CONFIG.REST_BASE_URL}/orders?select=*&order=order_date_time.desc&offset=${from}&limit=${pageSize}`,
            {
                method: "GET",
                headers: {
                    apikey: CONFIG.SUPABASE_ANON_KEY,
                    Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Unable to fetch orders");
        }

        const data = await response.json();

        orders = orders.concat(data);

        if (data.length < pageSize) {
            break;
        }

        from += pageSize;
    }

    return orders;
}

function updateKPIs(orders) {
    const totalSales = orders.reduce((sum, order) => {
        return sum + getNetSale(order);
    }, 0);

    const totalBookings = orders.length;

    const customers = new Set(
        orders
            .map(order => order.user_id)
            .filter(id => id !== null && id !== undefined && id !== "")
    );

    const totalCustomers = customers.size;

    const averageSale = totalBookings > 0
        ? totalSales / totalBookings
        : 0;

    elements.totalSales.textContent = formatCurrency(totalSales);
    elements.totalBookings.textContent = formatNumber(totalBookings);
    elements.totalCustomers.textContent = formatNumber(totalCustomers);
    elements.averageSale.textContent = formatCurrency(averageSale);
}

function prepareSalesByDate(orders) {
    const salesByDate = {};

    orders.forEach(order => {
        const date = order.order_date_time;

        if (!date) {
            return;
        }

        const dateKey = new Date(date).toISOString().split("T")[0];

        if (!salesByDate[dateKey]) {
            salesByDate[dateKey] = 0;
        }

        salesByDate[dateKey] += getNetSale(order);
    });

    const dates = Object.keys(salesByDate).sort();

    return {
        labels: dates,
        values: dates.map(date => salesByDate[date])
    };
}

function createSalesChart(orders) {
    const canvas = document.getElementById("salesChart");

    if (salesChart) {
        salesChart.destroy();
    }

    const salesData = prepareSalesByDate(orders);

    salesChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: salesData.labels,
            datasets: [
                {
                    label: "Sales",
                    data: salesData.values,
                    borderColor: "#FF5500",
                    backgroundColor: "rgba(255, 85, 0, 0.12)",
                    borderWidth: 2,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                    pointHoverRadius: 5
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: "index"
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Sales: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        maxTicksLimit: 8
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

function prepareDistributionData(orders) {
    const productSales = {};

    orders.forEach(order => {
        const product = order.product_id ?? "Unknown";
        const sale = getNetSale(order);

        if (!productSales[product]) {
            productSales[product] = 0;
        }

        productSales[product] += sale;
    });

    const sortedProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1]);

    const topProducts = sortedProducts.slice(0, 7);
    const remaining = sortedProducts
        .slice(7)
        .reduce((sum, item) => sum + item[1], 0);

    const labels = topProducts.map(item => `Product ${item[0]}`);
    const values = topProducts.map(item => item[1]);

    if (remaining > 0) {
        labels.push("Other Products");
        values.push(remaining);
    }

    return {
        labels,
        values
    };
}

function createDistributionChart(orders) {
    const canvas = document.getElementById("distributionChart");

    if (distributionChart) {
        distributionChart.destroy();
    }

    const distributionData = prepareDistributionData(orders);

    distributionChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: distributionData.labels,
            datasets: [
                {
                    data: distributionData.values,
                    backgroundColor: [
                        "#FF5500",
                        "#FF7043",
                        "#FF8A65",
                        "#FFAB91",
                        "#FFCCBC",
                        "#FBE9E7",
                        "#E64A19",
                        "#9E9E9E"
                    ],
                    borderWidth: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "62%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            }
        }
    });
}

function createTable(orders) {
    elements.tableHeader.innerHTML = "";
    elements.tableBody.innerHTML = "";

    if (!orders.length) {
        return;
    }

    const columns = [
        {
            key: "order_no",
            label: "Order No"
        },
        {
            key: "order_date_time",
            label: "Date"
        },
        {
            key: "user_id",
            label: "Customer ID"
        },
        {
            key: "product_id",
            label: "Product ID"
        },
        {
            key: "amount",
            label: "Amount"
        },
        {
            key: "discount_amount",
            label: "Discount"
        },
        {
            key: "created_by",
            label: "Created By"
        }
    ];

    columns.forEach(column => {
        const th = document.createElement("th");
        th.textContent = column.label;
        elements.tableHeader.appendChild(th);
    });

    const displayOrders = orders.slice(0, 100);

    displayOrders.forEach(order => {
        const tr = document.createElement("tr");

        columns.forEach(column => {
            const td = document.createElement("td");
            let value = order[column.key];

            if (column.key === "amount" || column.key === "discount_amount") {
                value = formatCurrency(value);
            }

            if (column.key === "order_date_time" && value) {
                value = new Date(value).toLocaleDateString("en-US");
            }

            if (value === null || value === undefined || value === "") {
                value = "—";
            }

            td.textContent = value;
            tr.appendChild(td);
        });

        elements.tableBody.appendChild(tr);
    });
}

function updateStatus(orders) {
    const totalSales = orders.reduce((sum, order) => {
        return sum + getNetSale(order);
    }, 0);

    elements.salesStatus.textContent =
        `${formatNumber(orders.length)} orders • ${formatCurrency(totalSales)}`;
}

async function loadData() {
    showState("loading");

    elements.salesStatus.textContent = "Loading...";

    try {
        const orders = await fetchOrders();

        allOrders = orders;

        if (!orders.length) {
            elements.totalSales.textContent = "$0.00";
            elements.totalBookings.textContent = "0";
            elements.totalCustomers.textContent = "0";
            elements.averageSale.textContent = "$0.00";

            showState("empty");

            elements.tableHeader.innerHTML = "";
            elements.tableBody.innerHTML = "";

            if (salesChart) {
                salesChart.destroy();
                salesChart = null;
            }

            if (distributionChart) {
                distributionChart.destroy();
                distributionChart = null;
            }

            return;
        }

        showState("success");

        updateKPIs(orders);
        updateStatus(orders);
        createSalesChart(orders);
        createDistributionChart(orders);
        createTable(orders);

    } catch (error) {
        console.error("Dashboard error:", error);

        showState("error");

        elements.salesStatus.textContent = "Failed to load";

        elements.totalSales.textContent = "—";
        elements.totalBookings.textContent = "—";
        elements.totalCustomers.textContent = "—";
        elements.averageSale.textContent = "—";
    }
}

elements.refreshButton.addEventListener("click", loadData);

document.addEventListener("DOMContentLoaded", loadData);