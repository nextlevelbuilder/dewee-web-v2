---
title: Six workflows to try in your workspace
description: Try six practical Dewee recipes for support, sales, marketing, recruiting, software delivery and daily operations. Check the result and undo each setup.
section: resources
order: 4
updated: 2026-11-30
---

Choose a recipe you can try with a workspace you manage. Each starts with one agent and a small input. Check its output in a private conversation before connecting a public channel or scheduling delivery.

## Customer support — hand a conversation to a person

Use a website chat agent with the [handoff settings](/docs/integrations/website-chat) enabled and a staff member on duty in Live. Open the test chat as a visitor, ask a question, then choose **Talk to a person**. The widget should show the wait status. Have the staff member take over in Live and answer. Verify the visitor sees a single staff reply and the agent stays quiet during takeover. Try the off-duty path separately: the assistant continues and the widget asks how staff can reach the visitor. End takeover and disable the host option when the trial is over.

## Sales — answer from a product brief

In [Memory and knowledge](/docs/console/memory-and-knowledge), place an approved product brief in the Shared or Team collection visible to the sales agent containing a real limitation and its effective date. Ask, “Does this plan include the feature, and where is that documented?” Compare the answer with the brief. Next ask about a feature the brief does not mention. A salesperson should be able to distinguish documented terms from questions that need a product owner. Keep the response as a draft until reviewed. Remove the test document from that collection when the brief is withdrawn.

## Marketing — review one campaign before publishing

Give an agent a campaign brief, the approved copy and its intended audience in a private chat. Ask for two headline drafts and the sentence in the brief supporting each claim. Have the campaign owner compare those claims and select a version. Keep publishing credentials outside this trial. To repeat it, reuse the brief and the same prompt in a new conversation. Discard the draft if the source or audience changes.

## Recruiting — prepare an interview guide

Use an approved role description and an interviewer's list of job-related criteria. Ask the agent to draft one question per criterion and identify the part of the description that supports it. An interviewer reviews the wording, removes unsupported requirements and owns the hiring decision. The trial needs no candidate records or access to an applicant tracking system. When the role changes, withdraw the old guide and rerun it against the new description.

## Software delivery — review a change before applying it

Give a review agent the proposed patch and the repository's acceptance criteria. Ask for the affected behavior, one likely regression and a focused test for it. Check each finding against the diff and run the proposed test through the repository's normal review process. Use a [DevBox](/docs/runtime/devbox) where enabled if the agent needs an isolated working directory. Inspect its changes before publishing to a branch. To undo the trial, discard the draft patch and release any temporary access.

## Operations — deliver a weekday standup to a test group

Create a bot with Telegram's BotFather and keep its token in the [channel settings](/docs/integrations/channels). Connect it to the intended agent and use a private test group. Confirm a mention reaches that agent before setting up delivery. In [Schedules](/docs/console/schedules-and-workflows), choose that agent, a weekday 09:00 schedule, the team's time zone and enable **Deliver output to a channel**. Select Telegram and enter the test group's ID in **Recipient**. Supply the team's previous updates and ask for unresolved items with their owners. Select **Run now** and compare the delivered message with its run history. Pause the schedule if the timing, group or content is wrong. Remove the test channel when finished.
