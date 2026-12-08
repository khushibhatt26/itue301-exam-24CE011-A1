const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - Preparing SMS for ${email} (Tracking: ${trackingId}, Destination: ${destinationCity})`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} - SMS sent for ${trackingId}`
    );
  } catch (error) {
    console.error(`[NOTIFY] error ${new Date().toISOString()}:`, error.message);
  }
});
