# DockShift

Which truck should take the next available unloading bay when the factory is running out of parts?

A decision simulator by Swarup Holkar · Team CodeWithSwarup. All examples are synthetic. No factory integration or measured savings are claimed.

## Reproduce the decision

1. With three trucks, arrival order costs 21 minutes each on the brake and steering lines. Select Door panels to inspect this choice.
2. Unload brake kits, steering racks and door panels in that order. The loads reach their lines after 15, 31 and 54 minutes, before stock runs out at 18, 34 and 75 minutes.
3. Set brake kits ETA to 12 minutes. The best first truck changes to steering racks. Even then, brake kits arrive at the line at minute 29. A reserve of 22 kits before stockout bridges that 11-minute gap at two kits per minute.
4. If stores can provide those kits immediately, edit brake stock from 36 to 58. Verify zero projected stoppage and print the revised sheet for review.

## Rush hour

Load rush hour to replace the queue with six example trucks. Compare the best single-bay result (66 lost line-minutes) with two identical bays (0). The arrival-order baseline changes with the bay count. In two-bay mode, inspect a truck to see the best plan where it starts first, allowing simultaneous starts. Delaying brake kits by 12 minutes leaves a shortage that capacity alone cannot fix. Simulate reserves, undo the allocation or export the selected plan to CSV.

## Method and limits

Each permutation specifies chronological start order. Assign the earliest free bay and start at the latest of truck arrival, bay availability and the previous start. A dock hold affects all bays. Transfer runs independently. For each line add max(0, delivery time − stock / consumption). Minimize the sum, breaking ties by worst outage then bay finish. Keep the best schedule for each possible first truck. At most 8! = 40,320 orders. FIFO sorts by arrival, preserving entry order for ties.

One load per independent line, constant demand, sufficient replenishment, one or two identical bays, no shared transfer constraints. Simultaneous stoppages add together, so line-minutes differ from elapsed plant downtime. Reserve requirements apply to the displayed order and assume immediate availability. Review handling rules and physical constraints before acting. Edits are local to the tab.

## Run

Use Node 24. Run npm test and npm start, then visit http://localhost:3061 or open index.html directly. No dependencies. Render can set PORT and probe /api/status.

## Inspiration

[Route Optimiser](https://devpost.com/software/route-optimiser) explored delivery ordering. [MediNexus](https://www.linkedin.com/posts/dhruv-dawar-84553b286_winner-sih2024-smartindiahackathon-activity-7274279631824797696-T4vY) explored supply availability. This independent implementation links stock coverage to unloading decisions and computes the reserve needed after resequencing.


## Video walkthrough

[Watch the 82-second narrated demo](https://dockshift-swarup.onrender.com/DockShift-Demo.mp4) or choose **Watch demo** in the app. The walkthrough uses captioned captures of the simulator with synthetic narration. It covers the dispatch problem at 0:00, stock entry at 0:16, rush hour at 0:32, a late truck at 0:49 and supervisor handoff at 1:09.
