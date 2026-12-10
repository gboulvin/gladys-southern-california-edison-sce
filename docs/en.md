# Southern California Edison

Tracks the SCE **TOU-D-PRIME** time-of-use rate plan in Gladys: current price, rate period and peak events.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Southern California Edison** and click **Install**. Wait for the container to start.

## Configuration

The schedule is built in (Pacific time, every day): on-peak 4-9 pm, super off-peak 8 am-4 pm from October to May, off-peak otherwise. SCE changes its prices often, so enter your own prices ($/kWh) from your rate sheet. The prices are approximations by default. The integration needs no SCE account: it only computes the schedule. It is limited to the United States (SCE customers).

## Usage

The **SCE TOU-D-PRIME** device shows the price, the rate period (0 super off-peak, 1 off-peak, 2 on-peak), a peak flag and the minutes to the next peak. Use the **Show the current rate** button in the configuration to check it.

## Scenes and dashboards

- Triggers **Peak period starts** / **Peak period ends**, filterable by season, with the variables `season` and `price`.
- Scene action **Get the current rate**: outputs `price`, `period`, `is_peak`, `minutes_to_next_peak`.
- Widget **SCE rate** for the dashboard: price, period, countdown and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-southern-california-edison-sce/issues).
