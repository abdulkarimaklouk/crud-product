
let form = document.forms[0];

form.addEventListener("submit", function(event) {
    event.preventDefault();
});

let title = document.querySelector(`[name="title"]`);
let price = document.querySelector(`[name="price"]`);
let taxes = document.querySelector(`[name="taxes"]`);
let ads = document.querySelector(`[name="ads"]`);
let discount = document.querySelector(`[name="discount"]`);
let span = document.querySelector("span");
let count = document.querySelector(`[name="count"]`);
let category = document.querySelector(`[name="category"]`);
let btnCreate = document.querySelector(`.create`);
let search = document.querySelector(`[name="Search"]`);
let searchByTitle = document.querySelector(`.ser button:first-child`);
let searchByCatgory = document.querySelector(`.ser button:last-child`);
let btnDeleAll = document.querySelector(`section > button`);
let tbody = document.querySelector("tbody");

let arr;
let editingIndex = null;
let searchMode = "title";

// Get data from localStorage
let data = localStorage.getItem("arr");

try {
    arr = data ? JSON.parse(data) : [];
    if (!Array.isArray(arr)) arr = [];
} catch {
    arr = [];
}

// Initial rendering
createElement();


// Delete All Count
function delALLCount() {
    if (arr.length !== 0) {
        btnDeleAll.textContent = `Delete All(${arr.length})`;
    } else {
        btnDeleAll.textContent = "Delete All";
    }
}

delALLCount();


// Create Button
btnCreate.onclick = createData;


// Create Data
function createData() {

    const titleValue = title.value.trim();
    const categoryValue = category.value.trim();

    const priceValue = Number(price.value);
    const taxesValue = Number(taxes.value);
    const adsValue = Number(ads.value);

    const discountValue = discount.value.trim() === ""
        ? 0
        : Number(discount.value);

    const countValue = count.value.trim() === ""
        ? null
        : Number(count.value);


    // Validation
    let validationMessage = "";

    if (!titleValue) {
        validationMessage = "Title is required.";

    } else if (!categoryValue) {
        validationMessage = "Category is required.";

    } else if (
        price.value.trim() === "" ||
        !Number.isFinite(priceValue) ||
        priceValue <= 0
    ) {
        validationMessage = "Price must be a number greater than 0.";

    } else if (
        taxes.value.trim() === "" ||
        !Number.isFinite(taxesValue) ||
        taxesValue < 0
    ) {
        validationMessage = "Taxes must be a non-negative number.";

    } else if (
        ads.value.trim() === "" ||
        !Number.isFinite(adsValue) ||
        adsValue < 0
    ) {
        validationMessage = "Ads must be a non-negative number.";

    } else if (
        !Number.isFinite(discountValue) ||
        discountValue < 0
    ) {
        validationMessage = "Discount must be a non-negative number.";

    } else if (
        countValue !== null &&
        (!Number.isInteger(countValue) || countValue <= 0)
    ) {
        validationMessage = "Count must be a positive integer.";
    }


    if (validationMessage) {
        alert(validationMessage);
        return;
    }


    // Create Object
    const product = {
        title: titleValue.toLowerCase(),
        price: priceValue,
        taxes: taxesValue,
        ads: adsValue,
        discount: discountValue,
        total: priceValue + taxesValue + adsValue - discountValue,
        category: categoryValue.toLowerCase(),
        update: "update",
        del: "delete"
    };


    // Update Existing Product
    if (editingIndex !== null) {

        arr[editingIndex] = product;

        editingIndex = null;

        btnCreate.textContent = "Create";

        count.disabled = false;

    } else {

        // Create Multiple Products
        let numberOfProducts = countValue === null ? 1 : countValue;

        for (let i = 0; i < numberOfProducts; i++) {
            arr.push({ ...product });
        }
    }


    dataToLocal();
    createElement();
    clear();
}


// Collection Process To Result Total
function Collection() {

    let total =
        Number(price.value) +
        Number(taxes.value) +
        Number(ads.value) -
        Number(discount.value || 0);

    if (
        price.value.trim() !== "" &&
        taxes.value.trim() !== "" &&
        ads.value.trim() !== ""
    ) {

        span.textContent = `Total: ${total}`;
        span.style.backgroundColor = "rgb(0,150,0)";

    } else {

        span.textContent = "Total:";
        span.style.backgroundColor = "red";
    }

    return total;
}


// Update Total When Inputs Change
[price, taxes, ads, discount].forEach(function(input) {
    input.addEventListener("input", Collection);
});

Collection();


// Data To LocalStorage
function dataToLocal() {
    localStorage.setItem("arr", JSON.stringify(arr));
}


// Clear After Create Or Update
function clear() {

    [...form].forEach(function(el) {

        if (el.localName === "input") {
            el.value = "";
        }

    });

    count.disabled = false;

    Collection();
}


// Create Element
function createele(ele) {
    return document.createElement(ele);
}


// Create Elements To Page
function createElement() {

    tbody.innerHTML = "";

    let filteredArr = arr.map((item, index) => ({
        ...item,
        originalIndex: index
    }));

    // Search Filter
    if (search.value.trim() !== "") {

        filteredArr = filteredArr.filter(function(el) {

            return el[searchMode].includes(
                search.value.trim().toLowerCase()
            );

        });
    }


    filteredArr.forEach(function(item, index) {

        let TR = createele("tr");

        TR.dataset.index = item.originalIndex;

        let ID = createele("td");
        ID.textContent = item.originalIndex + 1;

        let TITLE = createele("td");
        TITLE.textContent = item.title;

        let PRICE = createele("td");
        PRICE.textContent = item.price;

        let TAXES = createele("td");
        TAXES.textContent = item.taxes;

        let ADS = createele("td");
        ADS.textContent = item.ads;

        let DISCOUNT = createele("td");
        DISCOUNT.textContent = item.discount;

        let TOTAL = createele("td");
        TOTAL.textContent = item.total;

        let CATEGORY = createele("td");
        CATEGORY.textContent = item.category;

        let UPDATE = createele("td");
        let updateBtn = createele("button");
        updateBtn.textContent = "update";
        UPDATE.append(updateBtn);

        let DELE = createele("td");
        let deleteBtn = createele("button");
        deleteBtn.textContent = "delete";
        DELE.append(deleteBtn);

        TR.append(
            ID,
            TITLE,
            PRICE,
            TAXES,
            ADS,
            DISCOUNT,
            TOTAL,
            CATEGORY,
            UPDATE,
            DELE
        );

        tbody.append(TR);

    });

    delALLCount();
}


// Delete And Update
document.querySelector("section").addEventListener("click", function(e) {

    const button = e.target.closest("button");

    if (!button) return;


    // Delete All
    if (button === btnDeleAll) {

        if (!confirm("Are you sure you want to delete all products?")) {
            return;
        }

        arr = [];

        dataToLocal();
        createElement();
        clear();

        return;
    }


    // Get Row
    const row = button.closest("tr");

    if (!row) return;

    const index = Number(row.dataset.index);


    // Delete One Element
    if (button.textContent.trim() === "delete") {

        arr.splice(index, 1);

        dataToLocal();
        createElement();

        return;
    }


    // Update
    if (button.textContent.trim() === "update") {

        let objIndex = arr[index];

        if (!objIndex) return;

        editingIndex = index;

        title.value = objIndex.title;
        price.value = objIndex.price;
        taxes.value = objIndex.taxes;
        ads.value = objIndex.ads;
        discount.value = objIndex.discount;
        category.value = objIndex.category;

        count.value = "";
        count.disabled = true;

        btnCreate.textContent = "Update";

        Collection();
    }

});


// Search Function
function serachFun() {

    // Search By Title Or Category
    document.querySelector(".ser").addEventListener("click", function(event) {

        if (event.target === searchByCatgory) {

            searchMode = "category";
            search.placeholder = "Search By Category";

        } else if (event.target === searchByTitle) {

            searchMode = "title";
            search.placeholder = "Search By Title";
        }

        search.value = "";

        createElement();
    });


    // Search Input
    search.addEventListener("input", function() {

        createElement();

    });

}

serachFun();
