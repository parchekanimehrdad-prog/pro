
document.addEventListener("DOMContentLoaded", function () {

    /* SETTINGS */

    const STORAGE_KEY = "nova_appointments";

    const ADMIN_USERNAME = "mehrdadcm";
    const ADMIN_PASSWORD = "138900";


    /* ELEMENTS */

    const menuButtons = document.querySelectorAll(".menu-button");
    const sections = document.querySelectorAll(".content-section");

    const form = document.getElementById("appointment-form");
    const message = document.getElementById("form-message");
    const dateInput = document.getElementById("date");

    const usersList = document.getElementById("users-list");
    const totalUsers = document.getElementById("total-users");

    const loginForm = document.getElementById("admin-login-form");
    const loginMessage = document.getElementById("login-message");

    const adminLogin = document.getElementById("admin-login");
    const adminDashboard = document.getElementById("admin-dashboard");

    const logoutButton = document.getElementById("admin-logout");

    let isAdminLoggedIn = false;


    /* NAVIGATION */

    menuButtons.forEach(button => {

        button.addEventListener("click", function () {

            const target = this.dataset.target;
            const selectedSection = document.getElementById(target);

            if (!selectedSection) return;

            sections.forEach(section => {
                section.hidden = true;
            });

            menuButtons.forEach(item => {
                item.classList.remove("active");
            });

            selectedSection.hidden = false;
            this.classList.add("active");

            if (target === "users") {

                if (isAdminLoggedIn) {
                    adminLogin.hidden = true;
                    adminDashboard.hidden = false;
                    displayUsers();
                } else {
                    adminLogin.hidden = false;
                    adminDashboard.hidden = true;
                    loginMessage.textContent = "";
                }

            }

            selectedSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


    /* DATE */

    function getToday() {

        const today = new Date();

        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        );

        return localDate.toISOString().split("T")[0];

    }

    dateInput.min = getToday();


    /* GET BOOKINGS */

    function getBookings() {

        try {

            const data = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {

            return [];

        }

    }


    /* SAVE BOOKINGS */

    function saveBookings(bookings) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(bookings)
        );

    }


    /* ADMIN LOGIN */

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const username = document.getElementById("admin-username").value.trim();
        const password = document.getElementById("admin-password").value;

        if (
            username === ADMIN_USERNAME &&
            password === ADMIN_PASSWORD
        ) {

            isAdminLoggedIn = true;

            adminLogin.hidden = true;
            adminDashboard.hidden = false;

            loginMessage.textContent = "";

            loginForm.reset();

            displayUsers();

        } else {

            loginMessage.textContent =
                "نام کاربری یا رمز عبور اشتباه است.";

        }

    });


    /* ADMIN LOGOUT */

    logoutButton.addEventListener("click", function () {

        isAdminLoggedIn = false;

        adminDashboard.hidden = true;
        adminLogin.hidden = false;

        loginForm.reset();

        loginMessage.textContent = "";

    });


    /* DISPLAY USERS */

    function displayUsers() {

        if (!isAdminLoggedIn) return;

        const bookings = getBookings();

        usersList.replaceChildren();

        totalUsers.textContent = bookings.length;

        if (bookings.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-users";
            empty.textContent = "هنوز هیچ درخواستی ثبت نشده است.";

            usersList.appendChild(empty);

            return;

        }

        bookings.forEach((booking, index) => {

            const card = document.createElement("div");

            card.className = "user-card";

            const details = [

                "شماره درخواست: " + (index + 1),
                "نام و نام خانوادگی: " + booking.fullname,
                "شماره تماس: " + booking.phone,
                "پزشک: " + booking.doctor,
                "نوع خدمات: " + booking.service,
                "تاریخ مراجعه: " + booking.date,
                "ساعت مراجعه: " + booking.time

            ];

            details.forEach(detail => {

                const paragraph = document.createElement("p");

                paragraph.textContent = detail;

                card.appendChild(paragraph);

            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "حذف درخواست";

            deleteButton.addEventListener("click", function () {

                if (!confirm("آیا از حذف این درخواست مطمئن هستید؟")) {
                    return;
                }

                const updatedBookings = getBookings();

                updatedBookings.splice(index, 1);

                try {

                    saveBookings(updatedBookings);

                    displayUsers();

                } catch (error) {

                    alert("حذف اطلاعات انجام نشد.");

                }

            });

            card.appendChild(deleteButton);

            usersList.appendChild(card);

        });

    }


    /* APPOINTMENT FORM */

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!form.checkValidity()) {

            form.reportValidity();

            return;

        }

        const booking = {

            fullname: document.getElementById("fullname").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            doctor: document.getElementById("doctor").value,
            service: document.getElementById("service").value,
            date: document.getElementById("date").value,
            time: document.getElementById("time").value,
            createdAt: new Date().toISOString()

        };

        if (
            !booking.fullname ||
            !/^09[0-9]{9}$/.test(booking.phone) ||
            !booking.doctor ||
            !booking.service ||
            !booking.date ||
            !booking.time
        ) {

            message.textContent =
                "لطفاً تمام اطلاعات را به‌درستی وارد کنید.";

            return;

        }

        if (booking.date < getToday()) {

            message.textContent =
                "تاریخ انتخاب‌شده معتبر نیست.";

            return;

        }

        try {

            const bookings = getBookings();

            bookings.push(booking);

            saveBookings(bookings);

            message.textContent =
                "درخواست شما با موفقیت ثبت شد.";

            form.reset();

            dateInput.min = getToday();

        } catch (error) {

            message.textContent =
                "خطا در ذخیره اطلاعات. دوباره تلاش کنید.";

        }

    });


});
