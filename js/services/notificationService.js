import { db } from "../firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    getDocs,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const notificationsRef = collection(db, "notifications");

// ======================================
// Create Notification
// ======================================

export async function createNotification(data){

    await addDoc(notificationsRef,{

        ...data,

        createdAt: serverTimestamp()

    });

}

// ======================================
// Delete Notification by Source
// ======================================

export async function deleteNotification(sourceId,type){

    const q = query(

        notificationsRef,

        where("sourceId","==",sourceId),

        where("type","==",type)

    );

    const snapshot = await getDocs(q);

    for(const notification of snapshot.docs){

        await deleteDoc(notification.ref);

    }

}