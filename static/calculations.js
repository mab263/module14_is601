
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("access_token");

    const form = document.getElementById("calculation-form");
    const inputA = document.getElementById("a");
    const inputB = document.getElementById("b");
    const inputType = document.getElementById("type");
    const saveButton = document.getElementById("save-button");
    const cancelButton = document.getElementById("cancel-edit-button");
    const formHeading = document.getElementById("form-heading");

    const tableBody = document.getElementById("calculations-body");
    const emptyMessage = document.getElementById("empty-message");
    const loadingMessage = document.getElementById("loading-message");

    const detailsSection = document.getElementById("calculation-details");
    const detailsContent = document.getElementById("details-content");

    const errorMessage = document.getElementById("error-message");
    const successMessage = document.getElementById("success-message");

    let editingId = null;

    // Require the user to log in before accessing calculations.
    if (!token) {
        window.location.href = "/login";
        return;
    }

    function showError(message) {
        errorMessage.textContent = message;
        successMessage.textContent = "";
    }

    function showSuccess(message) {
        successMessage.textContent = message;
        errorMessage.textContent = "";
    }

    function clearMessages() {
        errorMessage.textContent = "";
        successMessage.textContent = "";
    }

    function getErrorMessage(data) {
        if (data.error) {
            return data.error;
        }

        if (typeof data.detail === "string") {
            return data.detail;
        }

        if (Array.isArray(data.detail)) {
            return data.detail.map(item => item.msg).join("; ");
        }

        return "The request could not be completed.";
    }

    // Send authenticated requests to the API.
    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                "Authorization": `Bearer ${token}`,
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...options.headers
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("access_token");
            window.location.href = "/login";
            throw new Error("Your session has expired. Please log in again.");
        }

        if (response.status === 204) {
            if (!response.ok) {
                throw new Error("The request failed.");
            }
            return null;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(getErrorMessage(data));
        }

        return data;
    }

    function formatOperation(type) {
        const names = {
            Add: "Addition",
            Sub: "Subtraction",
            Multiply: "Multiplication",
            Divide: "Division"
        };

        return names[type] || type;
    }

    function formatDate(dateString) {
        if (!dateString) {
            return "—";
        }

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return dateString;
        }

        return date.toLocaleString();
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function createActionButton(label, className, calculationId) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.className = className;
        button.dataset.id = calculationId;
        return button;
    }

    // Browse: retrieve the logged-in user's calculations.
    async function loadCalculations() {
        loadingMessage.hidden = false;
        emptyMessage.hidden = true;
        tableBody.replaceChildren();

        try {
            const calculations = await apiRequest("/calculations");

            calculations.forEach(calculation => {
                const row = document.createElement("tr");

                row.appendChild(createCell(calculation.id));
                row.appendChild(createCell(calculation.a));
                row.appendChild(createCell(formatOperation(calculation.type)));
                row.appendChild(createCell(calculation.b));
                row.appendChild(createCell(calculation.result));
                row.appendChild(createCell(formatDate(calculation.created_at)));

                const actionsCell = document.createElement("td");

                actionsCell.appendChild(
                    createActionButton("Read", "read-button", calculation.id)
                );

                actionsCell.appendChild(
                    createActionButton("Edit", "edit-button", calculation.id)
                );

                actionsCell.appendChild(
                    createActionButton("Delete", "delete-button", calculation.id)
                );

                row.appendChild(actionsCell);
                tableBody.appendChild(row);
            });

            emptyMessage.hidden = calculations.length !== 0;
        } catch (error) {
            showError(error.message);
        } finally {
            loadingMessage.hidden = true;
        }
    }

    // Reset the form after adding, editing, or cancelling.
    function resetForm() {
        form.reset();
        editingId = null;

        formHeading.textContent = "New Calculation";
        saveButton.textContent = "Save Calculation";
        cancelButton.hidden = true;

        document.getElementById("a-error").textContent = "";
        document.getElementById("b-error").textContent = "";
    }

    // Validate and submit a new or updated calculation.
    form.addEventListener("submit", async event => {
        event.preventDefault();
        clearMessages();

        const a = inputA.valueAsNumber;
        const b = inputB.valueAsNumber;
        const type = inputType.value;

        document.getElementById("a-error").textContent = "";
        document.getElementById("b-error").textContent = "";

        let valid = true;

        if (inputA.value.trim() === "" || !Number.isFinite(a)) {
            document.getElementById("a-error").textContent =
                "Enter a valid first number.";
            valid = false;
        }

        if (inputB.value.trim() === "" || !Number.isFinite(b)) {
            document.getElementById("b-error").textContent =
                "Enter a valid second number.";
            valid = false;
        }

        if (type === "Divide" && b === 0) {
            document.getElementById("b-error").textContent =
                "Cannot divide by zero.";
            valid = false;
        }

        if (!valid) {
            return;
        }

        const payload = { a, b, type };

        saveButton.disabled = true;

        try {
            if (editingId !== null) {
                await apiRequest(`/calculations/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });

                showSuccess("Calculation updated successfully.");
            } else {
                await apiRequest("/calculations", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

                showSuccess("Calculation added successfully.");
            }

            resetForm();
            await loadCalculations();
        } catch (error) {
            showError(error.message);
        } finally {
            saveButton.disabled = false;
        }
    });

    // Read: retrieve and display one calculation.
    async function readCalculation(id) {
        clearMessages();

        try {
            const calculation = await apiRequest(`/calculations/${id}`);

            detailsContent.replaceChildren();

            const details = [
                ["ID", calculation.id],
                ["First number", calculation.a],
                ["Operation", formatOperation(calculation.type)],
                ["Second number", calculation.b],
                ["Result", calculation.result],
                ["Created", formatDate(calculation.created_at)]
            ];

            details.forEach(([label, value]) => {
                const paragraph = document.createElement("p");
                const strong = document.createElement("strong");

                strong.textContent = `${label}: `;
                paragraph.appendChild(strong);
                paragraph.appendChild(document.createTextNode(String(value)));

                detailsContent.appendChild(paragraph);
            });

            detailsSection.hidden = false;
        } catch (error) {
            showError(error.message);
        }
    }

    // Edit: retrieve an existing calculation and populate the form.
    async function editCalculation(id) {
        clearMessages();

        try {
            const calculation = await apiRequest(`/calculations/${id}`);

            editingId = calculation.id;
            inputA.value = calculation.a;
            inputB.value = calculation.b;
            inputType.value = calculation.type;

            formHeading.textContent = `Edit Calculation #${id}`;
            saveButton.textContent = "Update Calculation";
            cancelButton.hidden = false;

            form.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (error) {
            showError(error.message);
        }
    }

    // Delete: remove a calculation after user confirmation.
    async function deleteCalculation(id) {
        const confirmed = window.confirm(
            `Are you sure you want to delete calculation #${id}?`
        );

        if (!confirmed) {
            return;
        }

        clearMessages();

        try {
            await apiRequest(`/calculations/${id}`, {
                method: "DELETE"
            });

            showSuccess("Calculation deleted successfully.");

            if (editingId === Number(id)) {
                resetForm();
            }

            await loadCalculations();
        } catch (error) {
            showError(error.message);
        }
    }

    // Handle Read, Edit, and Delete buttons in the table.
    tableBody.addEventListener("click", event => {
        const button = event.target.closest("button[data-id]");

        if (!button) {
            return;
        }

        const id = button.dataset.id;

        if (button.classList.contains("read-button")) {
            readCalculation(id);
        } else if (button.classList.contains("edit-button")) {
            editCalculation(id);
        } else if (button.classList.contains("delete-button")) {
            deleteCalculation(id);
        }
    });

    cancelButton.addEventListener("click", () => {
        resetForm();
        clearMessages();
    });

    document.getElementById("refresh-button").addEventListener(
        "click",
        () => {
            clearMessages();
            loadCalculations();
        }
    );

    document.getElementById("close-details-button").addEventListener(
        "click",
        () => {
            detailsSection.hidden = true;
        }
    );

    // Load the user's calculations when the dashboard opens.
    loadCalculations();
});