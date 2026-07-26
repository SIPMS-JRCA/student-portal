import { db } from "../firebase.js";

import { createNotification } from "./notificationService.js";

import {

    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp

}
from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

import { deleteNotification }
from "./notificationService.js";

// ======================================
// Collection
// ======================================

const drillsRef =
collection(db,"drillSchedules");

// ======================================
// Create Drill
// ======================================

export async function createDrill(drill){

    const drillDoc = await addDoc(

        drillsRef,

        {

            ...drill,

            createdAt: serverTimestamp()

        }

    );

    await createNotification({

        sourceId: drillDoc.id,

        type: "drill",

        title: drill.title,

        message:
            `${drill.type}
Location: ${drill.location}
Date: ${drill.date}
Time: ${drill.time}`,

        priority: "Drill"

    });

}

// ======================================
// Get Drills
// ======================================

export async function getDrills(){

    const q=query(

        drillsRef,

        orderBy("createdAt","desc")

    );

    const snapshot=await getDocs(q);

    return snapshot.docs.map(doc=>({

        id:doc.id,

        ...doc.data()

    }));

}

// ======================================
// Update Drill
// ======================================

export async function updateDrill(id,data){

    await updateDoc(

        doc(db,"drillSchedules",id),

        data

    );

}

// ======================================
// Delete Drill
// ======================================

export async function deleteDrill(id){

    // Delete the drill
    await deleteDoc(
        doc(db, "drillSchedules", id)
    );

    // Delete its notification
    await deleteNotification(id, "drill");

}