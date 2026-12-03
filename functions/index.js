
const {setGlobalOptions} = require("firebase-functions");
const {onCall, HttpsError} = require("firebase-functions/v2/https");

const {initializeApp} = require("firebase-admin/app");

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();

setGlobalOptions({
  maxInstances: 5,
});

// ======================================
// VERIFY APPROVED ADMIN APPLICANT
// ======================================

exports.verifyApprovedAdmin = onCall(
    async (request) => {
      // Require authentication
      if (!request.auth) {
        throw new HttpsError(
            "unauthenticated",
            "Please sign in with your Google account.",
        );
      }

      const user = request.auth;
      const uid = user.uid;

      const email = user.token.email?.trim().toLowerCase();

      // Require a verified Google account
      if (
        user.token.firebase?.sign_in_provider !== "google.com" ||
            user.token.email_verified !== true ||
            !email
      ) {
        throw new HttpsError(
            "permission-denied",
            "Please use a verified Google account.",
        );
      }

      const allowlistRef = db.collection("adminAllowlist").doc(uid);

      // Check whether the user is already an administrator
      const existingAdmin = await allowlistRef.get();

      if (existingAdmin.exists) {
        const existingEmail =
                existingAdmin.data().email?.trim().toLowerCase();

        if (existingEmail !== email) {
          throw new HttpsError(
              "permission-denied",
              "Your account does not match the administrator record.",
          );
        }

        return {
          success: true,
          message: "Administrator access is already active.",
        };
      }

      // Find an approved application matching the verified email
      const applications = await db
          .collection("adminApplications")
          .where("schoolEmail", "==", email)
          .where("status", "==", "approved")
          .limit(1)
          .get();

      if (applications.empty) {
        throw new HttpsError(
            "failed-precondition",
            "No approved administrator application was found " +
                "for this Google account.",
        );
      }

      const applicationDoc = applications.docs[0];
      const applicationRef = applicationDoc.ref;

      // Recheck the application and create the allowlist entry
      await db.runTransaction(async (transaction) => {
        const latestApplication =
                await transaction.get(applicationRef);

        const latestAdmin =
                await transaction.get(allowlistRef);

        if (!latestApplication.exists) {
          throw new HttpsError(
              "not-found",
              "The application could not be found.",
          );
        }

        const application = latestApplication.data();

        if (
          application.status !== "approved" ||
                application.schoolEmail?.trim().toLowerCase() !== email
        ) {
          throw new HttpsError(
              "permission-denied",
              "This application is not approved for this account.",
          );
        }

        if (latestAdmin.exists) {
          const savedEmail =
                    latestAdmin.data().email?.trim().toLowerCase();

          if (savedEmail !== email) {
            throw new HttpsError(
                "permission-denied",
                "This account does not match the administrator record.",
            );
          }
        }

        transaction.set(
            allowlistRef,
            {
              uid: uid,
              email: email,
              approvedAt: application.reviewedAt ||
                        FieldValue.serverTimestamp(),
              verifiedAt: FieldValue.serverTimestamp(),
              sourceApplicationId: applicationDoc.id,
            },
            {merge: true},
        );

        transaction.update(applicationRef, {
          verifiedAt: FieldValue.serverTimestamp(),
          verifiedUid: uid,
        });
      });

      return {
        success: true,
        message: "Administrator access has been granted.",
      };
    },
);
