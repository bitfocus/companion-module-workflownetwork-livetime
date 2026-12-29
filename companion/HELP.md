# LiveTime

Controls [LiveTime](https://www.workflownetwork.com/products/live-time) by Workflow Network through its [API](https://workflownetwork.zendesk.com/hc/en-us/articles/4421381933079).

## Set up LiveTime

1. Use version 1.18 or later, with the server on and the Presets Engine module enabled. That module is an in-app purchase.
2. In the preferences, turn on the API.
3. In the preferences, turn on **Use Server Password** and set a password.
4. Enter the address of the server and the password in this connection. The API uses port 1909.

## Actions

- **Main Timer** and **Aux Timer**: set, start, stop, reset, and add or subtract time
- **Overlay**: show and hide
- **Preset**: recall by number, previous and next

Presets must exist on the Mac that runs the server. To use presets from another Mac, export them there and import them on the server.

## Limits

- Setting a timer also starts it.
- Some versions of LiveTime have two problems of their own: the Auto-Start option of Reset does not work correctly, and Time of Day is slow to show up.
- There are no feedbacks or variables.
