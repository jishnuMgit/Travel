# Ticket Sales: FOP and Merchant rule, test report

Date of test: 2027-01-02. Tested against your `travel` database and the current code.

## The rule that was tested

| FOP (form of payment) | Merchant must be |
|---|---|
| Credit card (`CC` or `CASH+CC`) | Airline or Travel Agent (Not Applicable and empty are refused) |
| Anything else (`CASH`, `INV`) | Not Applicable or Travel Agent (Airline and empty are refused) |

The rule is in the screen's save check (`ticketSalesValidation.ts`, function `validateTicketHeader`). The backend does not check it.

## Result

| Part | What was tested | Result |
|---|---|---|
| A | The screen's check, 64 combinations: Domestic or International, One Way or Round Trip, 4 FOPs, 4 merchant values (NA, Airline, Travel Agent, empty) | **64 passed, 0 failed** |
| B | Real saves and reads back, 48 combinations: Domestic or International, One Way or Round Trip, 4 FOPs, 3 merchants | **48 passed, 0 failed** |
| Data safety | Row counts of tickets, customer lines and conjunction rows before and after | **Unchanged (1, 1, 1). Everything was rolled back.** |

## Part A: what the screen does, for each case

The same result holds for all four of Domestic/International and One Way/Round Trip, so the table shows each FOP and merchant once.

| FOP | Merchant: Not Applicable | Merchant: Airline | Merchant: Travel Agent | Merchant: empty |
|---|---|---|---|---|
| CASH | saved | refused | saved | refused |
| INV | saved | refused | saved | refused |
| CC | refused | saved | saved | refused |
| CASH+CC | refused | saved | saved | refused |

Messages shown:
- Card FOP refused: "Please select Merchant As either Airline Or Travel Agent"
- Non-card FOP refused: "Please Select Merchant As either 'Not Applicable  Or Travel Agent'"

Each of the 64 combinations gave exactly the result in the table.

### Other rules, checked while testing

| Case | Result |
|---|---|
| Round Trip with no Return Date, and also a wrong merchant | "Please select 'Return Date'" comes first (the date rules run before the merchant rule) |
| Round Trip with Return Date before the Flight Date | "'Return Date' should be greater than 'Flight Date'" |
| One Way with a Return Date typed | Accepted; the date is ignored and saved empty |
| Domestic: K7 of 15% added to the payment total | Accepted (the test used FOP amounts that add up to S. Fare + Tax + K7) |
| International: K7 = 0 | Accepted |

## Part B: full detail of the 48 saves

Each row is a real save into the database, then a read back. "Screen rule" is what the screen would have said. All 48 saved and read back the same FOP, merchant, trip, D/I and return date that were sent. A One Way ticket saved an empty Return Date; a Round Trip saved its Return Date.

| # | Type | Trip | FOP | Merchant | Saved and read back | Screen rule |
|---|---|---|---|---|---|---|
| 1 | Domestic | One Way | CASH | NA | OK: fop=CASH merchant=NA trip=OW d/i=D return=(empty) | allowed |
| 2 | Domestic | One Way | CASH | A | OK: fop=CASH merchant=A trip=OW d/i=D return=(empty) | refused |
| 3 | Domestic | One Way | CASH | T | OK: fop=CASH merchant=T trip=OW d/i=D return=(empty) | allowed |
| 4 | Domestic | One Way | INV | NA | OK: fop=INV merchant=NA trip=OW d/i=D return=(empty) | allowed |
| 5 | Domestic | One Way | INV | A | OK: fop=INV merchant=A trip=OW d/i=D return=(empty) | refused |
| 6 | Domestic | One Way | INV | T | OK: fop=INV merchant=T trip=OW d/i=D return=(empty) | allowed |
| 7 | Domestic | One Way | CC | NA | OK: fop=CC merchant=NA trip=OW d/i=D return=(empty) | refused |
| 8 | Domestic | One Way | CC | A | OK: fop=CC merchant=A trip=OW d/i=D return=(empty) | allowed |
| 9 | Domestic | One Way | CC | T | OK: fop=CC merchant=T trip=OW d/i=D return=(empty) | allowed |
| 10 | Domestic | One Way | CASH+CC | NA | OK: fop=CASH+CC merchant=NA trip=OW d/i=D return=(empty) | refused |
| 11 | Domestic | One Way | CASH+CC | A | OK: fop=CASH+CC merchant=A trip=OW d/i=D return=(empty) | allowed |
| 12 | Domestic | One Way | CASH+CC | T | OK: fop=CASH+CC merchant=T trip=OW d/i=D return=(empty) | allowed |
| 13 | Domestic | Round Trip | CASH | NA | OK: fop=CASH merchant=NA trip=RT d/i=D return=10-01-2027 | allowed |
| 14 | Domestic | Round Trip | CASH | A | OK: fop=CASH merchant=A trip=RT d/i=D return=10-01-2027 | refused |
| 15 | Domestic | Round Trip | CASH | T | OK: fop=CASH merchant=T trip=RT d/i=D return=10-01-2027 | allowed |
| 16 | Domestic | Round Trip | INV | NA | OK: fop=INV merchant=NA trip=RT d/i=D return=10-01-2027 | allowed |
| 17 | Domestic | Round Trip | INV | A | OK: fop=INV merchant=A trip=RT d/i=D return=10-01-2027 | refused |
| 18 | Domestic | Round Trip | INV | T | OK: fop=INV merchant=T trip=RT d/i=D return=10-01-2027 | allowed |
| 19 | Domestic | Round Trip | CC | NA | OK: fop=CC merchant=NA trip=RT d/i=D return=10-01-2027 | refused |
| 20 | Domestic | Round Trip | CC | A | OK: fop=CC merchant=A trip=RT d/i=D return=10-01-2027 | allowed |
| 21 | Domestic | Round Trip | CC | T | OK: fop=CC merchant=T trip=RT d/i=D return=10-01-2027 | allowed |
| 22 | Domestic | Round Trip | CASH+CC | NA | OK: fop=CASH+CC merchant=NA trip=RT d/i=D return=10-01-2027 | refused |
| 23 | Domestic | Round Trip | CASH+CC | A | OK: fop=CASH+CC merchant=A trip=RT d/i=D return=10-01-2027 | allowed |
| 24 | Domestic | Round Trip | CASH+CC | T | OK: fop=CASH+CC merchant=T trip=RT d/i=D return=10-01-2027 | allowed |
| 25 | International | One Way | CASH | NA | OK: fop=CASH merchant=NA trip=OW d/i=I return=(empty) | allowed |
| 26 | International | One Way | CASH | A | OK: fop=CASH merchant=A trip=OW d/i=I return=(empty) | refused |
| 27 | International | One Way | CASH | T | OK: fop=CASH merchant=T trip=OW d/i=I return=(empty) | allowed |
| 28 | International | One Way | INV | NA | OK: fop=INV merchant=NA trip=OW d/i=I return=(empty) | allowed |
| 29 | International | One Way | INV | A | OK: fop=INV merchant=A trip=OW d/i=I return=(empty) | refused |
| 30 | International | One Way | INV | T | OK: fop=INV merchant=T trip=OW d/i=I return=(empty) | allowed |
| 31 | International | One Way | CC | NA | OK: fop=CC merchant=NA trip=OW d/i=I return=(empty) | refused |
| 32 | International | One Way | CC | A | OK: fop=CC merchant=A trip=OW d/i=I return=(empty) | allowed |
| 33 | International | One Way | CC | T | OK: fop=CC merchant=T trip=OW d/i=I return=(empty) | allowed |
| 34 | International | One Way | CASH+CC | NA | OK: fop=CASH+CC merchant=NA trip=OW d/i=I return=(empty) | refused |
| 35 | International | One Way | CASH+CC | A | OK: fop=CASH+CC merchant=A trip=OW d/i=I return=(empty) | allowed |
| 36 | International | One Way | CASH+CC | T | OK: fop=CASH+CC merchant=T trip=OW d/i=I return=(empty) | allowed |
| 37 | International | Round Trip | CASH | NA | OK: fop=CASH merchant=NA trip=RT d/i=I return=10-01-2027 | allowed |
| 38 | International | Round Trip | CASH | A | OK: fop=CASH merchant=A trip=RT d/i=I return=10-01-2027 | refused |
| 39 | International | Round Trip | CASH | T | OK: fop=CASH merchant=T trip=RT d/i=I return=10-01-2027 | allowed |
| 40 | International | Round Trip | INV | NA | OK: fop=INV merchant=NA trip=RT d/i=I return=10-01-2027 | allowed |
| 41 | International | Round Trip | INV | A | OK: fop=INV merchant=A trip=RT d/i=I return=10-01-2027 | refused |
| 42 | International | Round Trip | INV | T | OK: fop=INV merchant=T trip=RT d/i=I return=10-01-2027 | allowed |
| 43 | International | Round Trip | CC | NA | OK: fop=CC merchant=NA trip=RT d/i=I return=10-01-2027 | refused |
| 44 | International | Round Trip | CC | A | OK: fop=CC merchant=A trip=RT d/i=I return=10-01-2027 | allowed |
| 45 | International | Round Trip | CC | T | OK: fop=CC merchant=T trip=RT d/i=I return=10-01-2027 | allowed |
| 46 | International | Round Trip | CASH+CC | NA | OK: fop=CASH+CC merchant=NA trip=RT d/i=I return=10-01-2027 | refused |
| 47 | International | Round Trip | CASH+CC | A | OK: fop=CASH+CC merchant=A trip=RT d/i=I return=10-01-2027 | allowed |
| 48 | International | Round Trip | CASH+CC | T | OK: fop=CASH+CC merchant=T trip=RT d/i=I return=10-01-2027 | allowed |

## What this means

- The screen's merchant rule works as described in every combination tested. Domestic or International and One Way or Round Trip make no difference to it; only the FOP and the merchant decide.
- Saving works for all combinations that the screen allows.
- The backend does not enforce the merchant rule. The 16 combinations that the screen refuses (for example CASH with Airline, or CC with Not Applicable) are accepted if they are sent to the backend directly. In normal use the screen stops them first.
- An empty merchant is refused for every FOP.
- Nothing was kept: your data has the same number of rows as before.

## How to repeat the test

The test script is not kept in the project. Ask me to run it again if the rule changes.
