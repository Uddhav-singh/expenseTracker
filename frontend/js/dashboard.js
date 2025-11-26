// ============================================================================
const BASE_URL = 'http://localhost:3000';

document.addEventListener("DOMContentLoaded", () => {
  const expenseForm = document.getElementById("expenseForm");
  const expenseList = document.getElementById("expenseList");
  const numExpensesInput = document.getElementById("numExpenses");
  const setNumExpensesBtn = document.getElementById("setNumExpensesBtn");
  const prevPageBtn = document.getElementById("prevPageBtn");
  const nextPageBtn = document.getElementById("nextPageBtn");

  const token = localStorage.getItem("token");
  let currentPage = 1;
  let itemsPerPage = parseInt(localStorage.getItem("itemsPerPage")) || 5;

  async function displayExpenses(page, limit) {
    try {
      const response = await axios.get(`${BASE_URL}/user/expenses`, {
        params: { limit, offset: (page - 1) * limit },
        headers: { Authorization: token },
      });
      const expenses = response.data;

      expenseList.innerHTML = "";
      expenses.forEach((expense) => {
        const listItem = document.createElement("li");
        listItem.id = `expense-${expense.id}`; // Set unique ID for the list item
        listItem.textContent = `${expense.amount} - ${expense.description} - ${expense.category}`;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editExpense(expense));
        listItem.appendChild(editBtn);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteExpense(expense.id));
        listItem.appendChild(deleteBtn);

        expenseList.appendChild(listItem);
      });

      // Enable/disable buttons based on page status
      prevPageBtn.disabled = page === 1;
      nextPageBtn.disabled = expenses.length < limit; // Disable if fewer items are returned

      document.getElementById("amount").value = "";
      document.getElementById("description").value = "";
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  }

  async function addExpense(event) {
    event.preventDefault();

    const amount = document.getElementById("amount").value;
    const description = document.getElementById("description").value;
    const category = document.getElementById("category").value;

    try {
      await axios.post(
        `${BASE_URL}/user/expenses`,
        { amount, description, category },
        { headers: { Authorization: token } }
      );
      displayExpenses(currentPage, itemsPerPage);
    } catch (error) {
      console.error("Error adding expense:", error);
    }
  }

  async function deleteExpense(expenseId) {
    try {
      await axios.delete(`${BASE_URL}/user/expenses/${expenseId}`, {
        headers: { Authorization: token },
      });
      displayExpenses(currentPage, itemsPerPage);
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  }

  // Edit functionality for expenses
  function editExpense(expense) {
    document.getElementById("amount").value = expense.amount;
    document.getElementById("description").value = expense.description;
    document.getElementById("category").value = expense.category;

    // // Remove the targeted list item from the DOM
    const listItem = document.getElementById(`expense-${expense.id}`);
    if (listItem) {
      listItem.remove();
    }

    // Add event listener to the submit button of the form to update the expense
    expenseForm.removeEventListener("submit", addExpense);
    expenseForm.addEventListener("submit", (event) => updateExpense(event, expense.id));

  }

  async function updateExpense(event, expenseId) {
    event.preventDefault();

    const amount = document.getElementById("amount").value;
    const description = document.getElementById("description").value;
    const category = document.getElementById("category").value;

    try {
      // Update the expense in the backend
      await axios.post(
        `${BASE_URL}/user/expenses/${expenseId}`,
        { amount, description, category },
        { headers: { Authorization: token } }
      );

      // Clear the form
      document.getElementById("amount").value = "";
      document.getElementById("description").value = "";
      document.getElementById("category").value = "";

      displayExpenses(currentPage, itemsPerPage);
    } catch (error) {
      console.error("Error updating expense:", error);
    }
  }



  // Pagination button handlers


  prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      displayExpenses(currentPage, itemsPerPage);
    }
  });

  nextPageBtn.addEventListener("click", () => {
    currentPage++;
    displayExpenses(currentPage, itemsPerPage);
  });

  setNumExpensesBtn.addEventListener("click", () => {
    itemsPerPage = parseInt(numExpensesInput.value) || 5;
    localStorage.setItem("itemsPerPage", itemsPerPage);
    currentPage = 1; // Reset to the first page
    displayExpenses(currentPage, itemsPerPage);
  });

  expenseForm.addEventListener("submit", addExpense);

  // Initial display
  displayExpenses(currentPage, itemsPerPage);
});

// // Buy Premium Function

document.getElementById("buyPremiumBtn").addEventListener("click", async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      `${BASE_URL}/api/payment/create-order`,
      {},
      {
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
      }
    );

    const order = response.data;

    const options = {
      key: "rzp_test_DUVm7xQwKRRlSY",// Replace with your Razorpay Key ID
      amount: order.amount,
      currency: order.currency,
      name: "Expense Tracker",
      description: "Upgrade to Premium",
      order_id: order.id,
      handler: async function (response) {
        try {
          await axios.post(
            `${BASE_URL}/api/payment/verify-payment`,
            {
              payment_id: response.razorpay_payment_id,
              order_id: response.razorpay_order_id,
              signature: response.razorpay_signature,
            },
            {
              headers: {
                Authorization: token,
                "Content-Type": "application/json",
              },
            }
          );

          alert("Payment Successful! You are now a Premium User.");
          document.getElementById("buyPremiumBtn").style.display = "none";
          document.getElementById("isPremiumUser").textContent =
            "You are a premium user!";
        } catch (error) {
          console.error("Error verifying payment:", error);
          alert("Payment Verification Failed!");
        }
      },
      theme: {
        color: "#F37254",
      },
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    alert("Failed to initiate payment. Please try again.");
  }
});

// Download Expenses Function

async function downloadData() {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("Authentication token is missing. Please log in.");
    }

    const response = await axios.get(`${BASE_URL}/user/download`, {
      headers: { Authorization: token },
    });

    if (response.status === 200) {
      const fileURL = response.data.fileURL;
      if (fileURL) {
        const anchor = document.createElement("a");
        anchor.href = fileURL;
        anchor.download = "expenses.csv";
        anchor.click();
      } else {
        throw new Error("File URL is missing in the response.");
      }
    } else {
      throw new Error(response.data.message || "Failed to download the file.");
    }
  } catch (error) {
    console.error("Error downloading expenses:", error.message);
    alert("Failed to download expenses. Please try again.");
  }
}

// Show Leaderboard Function
document.getElementById("leaderBoard").addEventListener("click", async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("Authentication token is missing. Please log in.");
    }

    const response = await axios.get(
      `${BASE_URL}/premium/showleaderboard`,
      {
        headers: { Authorization: token },
      }
    );

    const leaderboard = response.data;
    const leaderboardElement = document.getElementById("leaderboardList");

    leaderboardElement.innerHTML = ""; // Clear previous leaderboard entries

    if (Array.isArray(leaderboard)) {
      leaderboard.forEach((user) => {
        const listItem = document.createElement("li");
        listItem.textContent = `${user.username}: $${user.totalExpense}`;
        leaderboardElement.appendChild(listItem);
      });
    } else {
      throw new Error("Invalid leaderboard data received.");
    }
  } catch (error) {
    console.error("Error fetching leaderboard:", error.message);
    alert("Failed to fetch leaderboard. Please try again.");
  }
});

// Check if the user is a premium user on page load
window.onload = async function () {
  const token = localStorage.getItem("token");
  try {
    const response = await axios.get(`${BASE_URL}/api/user`, {
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    });
    const userData = response.data;
    const isPremiumUser = userData.isPremiumUser;

    // Update UI based on premium status
    if (isPremiumUser) {
      document.getElementById("isPremiumUser").textContent =
        "You are a premium user!";
      document.getElementById("buyPremiumBtn").style.display = "none";
    } else {
      document.getElementById("isPremiumUser").textContent =
        "Upgrade to premium for exclusive benefits.";
      document.getElementById("downloadBtn").style.display = "none";
    }
    //   if (response.data.isPremiumUser) {
    //       document.getElementById('buyPremiumBtn').style.display = 'none';

    //   }
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
};
