import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";


onAuthStateChanged(auth, async (user)=>{

    if (user) {

        console.log("Logged in user:", user.email);

        const userSnap = await getDoc(
            doc(db,"users",user.uid)
        );


        if(userSnap.exists()){

            const data = userSnap.data();


            if(data.role === "admin"){

                window.location.href =
                "admin-dashboard.html";

            }
            else{

                window.location.href =
                "dashboard.html";

            }

        }

    }

});