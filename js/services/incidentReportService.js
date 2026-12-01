import { db } from "../firebase.js";

import {
    collection,
    addDoc,
    query,
    where,
    orderBy,
    getDocs,
    serverTimestamp,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const reportsRef = collection(db, "incidentReports");

// Submit a report without requiring a student account.
export async function submitIncidentReport(report) {
    await addDoc(reportsRef, {
        username: report.username.trim(),
        incidentType: report.incidentType,
        location: report.location.trim(),
        description: report.description.trim(),
        status: "Pending",
        createdAt: serverTimestamp()
    });
}

// Retrieve reports belonging to a specific UID.
// Retained for compatibility with any older code.
export async function getStudentReports(uid) {
    const q = query(
        reportsRef,
        where("uid", "==", uid),
        orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
    }));
}

// Retrieve all reports for administrators.
export async function getAllReports() {
    const q = query(
        reportsRef,
        orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
    }));
}

// Update report status.
export async function updateIncidentStatus(id, status) {
    await updateDoc(
        doc(db, "incidentReports", id),
        { status }
    );
}

// Delete a report.
export async function deleteIncidentReport(id) {
    await deleteDoc(
        doc(db, "incidentReports", id)
    );
}