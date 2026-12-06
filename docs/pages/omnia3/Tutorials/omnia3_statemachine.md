---
title: State Machine Tutorial
keywords: omnia3
summary: "Learn to create and apply state machines to an entity"
sidebar: omnia3_sidebar
permalink: omnia3_statemachine.html
folder: omnia3
---

## 1. Introduction

Now that you have completed the Beginner Tutorial, whose result is a functional order management application, this State Machines Tutorial will focus on the addition of Document states to our application's Purchase Order Document.

In this example, we’ll create a state machine for our document with four states: "Initial", "Review", "Approved" and "Denied". When a user submits a document it will adopt the "Review" state. If accepted, the document will move to the "Approved" state, if rejected, it will move to the "Rejected" state.

To know more about how State Machines work, see our [State Machine](omnia3_modeler_statemachines.html) page.

## 2. Prerequisites

This tutorial assumes that you have created a OMNIA tenant, and are logged in as a user with modeling privileges to this tenant.

It is necessary to have completed the steps in the [Beginner tutorial](omnia3_beginnertutorial.html), as this tutorial builds upon it.

## 3. State Machine

1. Go to the modeling area and access the option **_Business / State Machines / Add New_**

   1.1. Click on the "Related to" field and select the option **_Document / Purchase Order_**

   ![Create state machine](/images/tutorials/statemachine/modeler-create-state-machine.jpg)
   ![New state machine](/images/tutorials/statemachine/modeler-new-state-machine.jpg)

   1.2. Open the new "PurchaseOrderStateMachine" by clicking on it and use the "Add New" button to add the new "Review" state

   ![Add new state](/images/tutorials/statemachine/modeler-add-new-state.jpg)

   1.3 Repeat the process to create the "Approved" and "Rejected" states, but in these states activate the options "Disable all attributes" and "Disable all operations":
   ![Add new state approved](/images/tutorials/statemachine/modeler-add-approved-state.jpg)
   ![Add new state rejected](/images/tutorials/statemachine/modeler-add-rejected-state.jpg)

   1.4 Let's remove the "Completed" state, since we're not going to use it, by simply accessing it and using the "Delete" option:
   ![Delete completed](/images/tutorials/statemachine/modeler-delete-completed-state.jpg)

   1.5 Now let's add the decisions that will trigger our document's state transitions:

   1.5.1 Open the "Review" state (it will open on the "Decisions" tab by default), click on "Add New", fill its name as "Approve" and save it.
   ![Add approved decision](/images/tutorials/statemachine/modeler-add-approve-decision.jpg)

   1.5.2 Add another decision to the "Review" state, but this time name it "Reject" and make the decision commentary required:
   ![Add rejected decision](/images/tutorials/statemachine/modeler-add-rejected-decision.jpg)

   1.6 Now let's finalize our state machine by adding Transitions:

   1.6.1 Go back to your state machine, open the "Initial" state, go to the tab "Transitions" and "Add New":
   ![Initial to review transition](/images/tutorials/statemachine/modeler-add-initialtoreview-transition.jpg)

   1.6.2 Now go to the "Review" state, access the "Transitions" tab and let's add two new transitions:

   - ReviewToApproved
     ![Review to approved](/images/tutorials/statemachine/modeler-add-reviewtoapproved-transition.jpg)
   - ReviewToRejected
     ![Review to rejected](/images/tutorials/statemachine/modeler-add-reviewtorejected-transition.jpg)

   This is what your State Machine should look like:
   ![Add approved decision](/images/tutorials/statemachine/modeler-statemachine-finished.jpg)

   1.7 Build and Deploy your model and visit your application

   1.7.1 Create a new Purchase Order Document and submit it
   ![Add new document](/images/tutorials/statemachine/application-add-purchaseorder.jpg)

   1.7.2 Now open that same document and approve it.
   ![Open review document](/images/tutorials/statemachine/application-review-purchaseorder.jpg)

   This should be the look of your approved document:
   ![Accepted document](/images/tutorials/statemachine/application-approved-purchaseorder.jpg)

   1.7.3 Let's create another document, but this time reject it, instead of accepting it, and add the rejection commentary:
   ![Add commentary](/images/tutorials/statemachine/application-comment-purchaseorder.jpg)

   1.7.4 Now open the rejected document and use the option "More Options" > "Show History". You should now see the commentary that rejected the document.
   ![Open history tab](/images/tutorials/statemachine/application-purchaseorder-history.jpg)

That's it, we've just created a new State Machine and added it to our Purchase Order Management.
