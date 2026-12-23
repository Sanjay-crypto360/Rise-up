# Enrollia Staff Web App

A responsive school staff workspace for enrollment, student records, class sections, reports, and fee tracking. It runs in a current desktop or mobile browser without installing a framework.

## Open on a laptop or computer

1. Extract the downloaded ZIP into a normal folder.
2. Double-click `Open-Enrollia-Web-App.bat` or open `index.html` in Edge or Chrome.

## Available in this local preview

- A responsive dashboard styled around the original Enrollia design, with animated page transitions, click ripples, enrollment charts, and a grade distribution donut based on saved records.
- Create and edit student applications, search and filter the review queue, and approve or reject applications.
- Approved students appear in the student records page.
- Parent/student family portal preview: guardians can see records matched to their email; a student preview sees records matched to the student's email. Families can track enrollment applications, view fee statements and payment history, print a family statement, and export linked records.
- Set up classes and sections, review enrollment reports, print, and export CSV.
- Administrator-only fee ledger: add itemized charges, due dates and notes; record partial or full payments; track outstanding and overdue balances; assign payment methods and receipt references; export the ledger.
- Administrator staff directory preview with editable names, work emails, phone numbers, job titles, roles, and active/suspended status.
- Set school name, academic year, currency, profile, and a preview role.
- Download and restore a JSON backup.
- Layout adapts to laptops, tablets, and phones.

## Preview the family portal

Open **Account & settings**, enter a sample account email, choose **Parent / student family account**, select **Parent / guardian** or **Student**, and save. A guardian preview matches the guardian email on applications; a student preview matches the student's email. The family portal then shows matching local records. These selectors are for interface preview only and do not verify anyone's identity.

## Important: preview versus a live school system

This folder is a local prototype. It saves data in the current browser on the current computer. It does **not** yet provide staff or family sign-in, school-wide real-time sharing, cloud backup, secure document uploads, or server-enforced roles. The staff directory is a profile preview and does not create logins or send invitations. Parent/student portal matching uses preview email fields and is not secure authentication. Do not enter real student or payment information here.

To use it across staff computers, the school must connect a hosted web app to a school-owned Firebase project. The Android project folder contains a draft Firebase backend, but there is no school Firebase project configuration in this web package and no cloud service has been deployed. See `CLOUD-READINESS.md` for what must be configured next.

No system can promise zero bugs or complete protection from every threat. The preview has no malware scanning because file uploads are disabled. E2E encryption is not implemented. For the planned live system, use HTTPS, Firebase Authentication, server-enforced Firestore rules and callable functions, App Check, backups, monitoring, security review, and file scanning before accepting uploaded documents. Cloud encryption at rest and TLS protect data in transit, but those controls are not the same as end-to-end encryption. Family accounts must be verified and linked to specific student record IDs by the school; never grant access based only on a name or a typed email address.

The Android APK and source are separate under `student-enrollment-android/`.
