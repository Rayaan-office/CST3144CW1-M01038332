let webStore = new Vue({
    el: '#app',
    data: {
        site_name: 'After School Classes',
        serverURL: 'https://cst3144cw1-backend-m01038332.onrender.com',
        courses: [],
        cart: [],
        showCourses: true,
        sortBy: 'topic',
        sortOrder: 'ascending',
        searchText: '',
        searchResults: [],
        teachers: [],
        selectedTeacher: '',
        teacherLessons: [],
        order: {
            name: '',
            phone: '+971'
        }
    },
    methods: {
        addToCart(course) {
            if (this.canAddToCart(course)) {
                this.cart.push(course.id);
                course.space--;
            }
        },
        canAddToCart(course) {
            return course.space > 0;
        },
        showCart() {
            this.showCourses = this.showCourses ? false : true;
        },
        cartCount(id) {
            let count = 0;
            for (let i = 0; i < this.cart.length; i++) {
                if (this.cart[i] === id) {
                    count++;
                }
            }
            return count;
        },
        removeFromCart(course) {
            // Build a new cart by removing the particular item and pushing the rest of items in new cart and mapping the new cart back to cart
            let newCart = [];
            let removed = false;
            for (let i = 0; i < this.cart.length; i++) {
                if (this.cart[i] === course.id && removed === false) {
                    removed = true;
                } else {
                    newCart.push(this.cart[i]);
                }
            }
            this.cart = newCart;
            course.space++;
            // Go back to the lessons page once the cart is empty
            if (this.cart.length === 0) {
                this.showCourses = true;
            }
        },
        submitForm() {
            // One lesson ID per space booked, e.g. [1001, 1001, 1003] is 3 spaces
            const newOrder = {
                name: this.order.name,
                phone: this.order.phone,
                lessonIDs: this.cart,
                space: this.cart.length
            };

            fetch(this.serverURL + '/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newOrder),
            })

            .then(response => response.json())
            .then(responseJSON => {
                this.updateSpaces();
                alert('Order submitted! Thank you, ' + this.order.name + '.');
                // Empty the cart and form, then go back to the lessons page
                this.cart = [];
                this.order.name = '';
                this.order.phone = '+971';
                this.showCourses = true;
            })
            .catch((error) => {
                alert('Order failed: ' + error);
            });
        },
        updateSpaces() {
            // Send one PUT for each lesson in the cart, with its new number of spaces
            for (let i = 0; i < this.courses.length; i++) {
                let course = this.courses[i];
                if (this.cartCount(course.id) > 0) {
                    fetch(this.serverURL + '/lessons/' + course.id, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ space: course.space }),
                    })

                    .then(response => response.json())
                    .then(responseJSON => {
                        console.log(course.topic + ' spaces updated: ' + responseJSON.msg);
                    })
                    .catch((error) => {
                        alert('Spaces update failed: ' + error);
                    });
                }
            }
        },
        searchLessons() {
            // The back end does the search; encodeURIComponent makes spaces and symbols safe in the URL
            fetch(this.serverURL + '/search?q=' + encodeURIComponent(this.searchText))
            .then(response => response.json())
            .then(responseJSON => {
                this.searchResults = responseJSON;
            })
            .catch((error) => {
                alert('Search failed: ' + error);
            });
        },
        showTeacherLessons() {
            // "All teachers" has no ID, so there is nothing to fetch
            if (this.selectedTeacher === '') {
                return;
            }
            fetch(this.serverURL + '/teachers/' + this.selectedTeacher + '/lessons')
            .then(response => response.json())
            .then(responseJSON => {
                this.teacherLessons = responseJSON;
            })
            .catch((error) => {
                alert('Loading teacher lessons failed: ' + error);
            });
        }
    },
    computed: {
        cartItemCount: function () {
            return this.cart.length || "";
        },
        cartTotal() {
            // Add up price × quantity for every lesson
            let total = 0;
            for (let i = 0; i < this.courses.length; i++) {
                total = total + this.courses[i].price * this.cartCount(this.courses[i].id);
            }
            return total;
        },
        sortedCourses() {
            let coursesArray = this.courses.slice(0);
            // When searching, only keep the lessons the back end sent back.
            // We keep our own copy of each lesson, because its spaces already count the cart.
            if (this.searchText !== '') {
                coursesArray = [];
                for (let i = 0; i < this.courses.length; i++) {
                    for (let j = 0; j < this.searchResults.length; j++) {
                        if (this.courses[i].id === this.searchResults[j].id) {
                            coursesArray.push(this.courses[i]);
                        }
                    }
                }
            }
            // When a teacher is chosen, only keep the lessons the back end says they teach
            if (this.selectedTeacher !== '') {
                let teacherArray = [];
                for (let i = 0; i < coursesArray.length; i++) {
                    for (let j = 0; j < this.teacherLessons.length; j++) {
                        if (coursesArray[i].id === this.teacherLessons[j].id) {
                            teacherArray.push(coursesArray[i]);
                        }
                    }
                }
                coursesArray = teacherArray;
            }
            // Save these first, because "this" doesn't mean the Vue app inside compare
            let sortBy = this.sortBy;
            let sortOrder = this.sortOrder;
            function compare(a, b) {
                let result = 0;
                if (a[sortBy] > b[sortBy]) {
                    result = 1;
                }
                if (a[sortBy] < b[sortBy]) {
                    result = -1;
                }
                // Flip the result to sort the other way
                if (sortOrder === 'descending') {
                    result = -result;
                }
                return result;
            }
            return coursesArray.sort(compare);
        },
        validName() {
            // Letters only (spaces allowed between words, e.g. "Rayaan Ali")
            let nameRegex = /^[A-Za-z]+( [A-Za-z]+)*$/;
            return nameRegex.test(this.order.name);
        },
        validPhone() {
            // UAE mobile: +971 followed by 5 and 8 more digits, e.g. +971501234567
            let phoneRegex = /^\+9715[0-9]{8}$/;
            return phoneRegex.test(this.order.phone);
        },
        canCheckout() {
            return this.validName && this.validPhone;
        }
    }
});

// Load the lessons from the back end when the page opens
fetch(webStore.serverURL + '/lessons')
.then(response => response.json())
.then(responseJSON => {
    webStore.courses = responseJSON;
});

// Load the teachers from the back end when the page opens
fetch(webStore.serverURL + '/teachers')
.then(response => response.json())
.then(responseJSON => {
    webStore.teachers = responseJSON;
});
