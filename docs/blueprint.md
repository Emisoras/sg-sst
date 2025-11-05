# **App Name**: SG-SST PABApp

## Core Features:

- User Authentication and Roles: Implement secure login, registration, and password recovery using Firebase Authentication with admin, manager, inspector, and viewer roles. Access control will be enforced based on these roles.
- Company Data Management: Enable input, storage, and display of company information (name, address, contact details, etc.) in Firestore. Include uploading the company logo to Firebase Storage and storing the URL in Firestore. Ensure forms are validated before submission.
- SG-SST Items Configuration: Load a list of applicable SG-SST items based on the number of employees and risk level of the company. Allow manual activation/deactivation of items. Store all this data in Firestore.
- Document Management: Allow uploading of documents (Word, Excel, PDF, image) to Firebase Storage, associating them with specific SG-SST items and store the URL in firestore. Implement version control. Provide options to download or view documents. Store related metadata in Firestore.
- Inspections Management: Create and manage inspections, including details such as type, date, location, responsible party, status, and observations. Allow uploading up to two photos per inspection. Store all of this data in Firestore.
- Statistics and Dashboard: Calculate and display key metrics like total accidents, absenteeism, and inspections using data stored in Firestore. Present this data visually using Chart.js. Enable exporting reports to PDF using jsPDF.
- AI-Powered Risk Insights: This tool helps users to see relevant regulation regarding Occupational health and safety. It leverages user provided information in addition to official public information for a jurisdiction. The regulation recommendations can be further filtered by an individual inspector for recommendations specific to an organization. AI evaluates compliance status with the standards. This can also create a specific inspection sheet based on the generated AI data. The regulations and associated compliancy assessments will also be automatically scheduled for periodic updates and revisions, where AI notifies relevant personal to update. (Regulations automatically gathered.)

## Style Guidelines:

- Primary color: Corporate red (#D32F2F) to represent the brand's identity.
- Background color: Light gray (#FAFAFA) to provide a clean and modern backdrop.
- Accent color: Darker red (#B71C1C) for emphasis on interactive elements and important actions.
- Body text font: 'PT Sans', a modern, readable sans-serif.
- Headline font: 'Space Grotesk', a versatile sans-serif.
- Use Material Design icons for a consistent and modern look throughout the application.
- Admin panel layout with a sidebar for navigation, a header with the logo and system name, and a dashboard with cards and indicators for key information. Ensure the layout is fully responsive for mobile devices.