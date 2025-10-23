## Populate sessions script:
npx ts-node insertCustomData.ts 6848c062ed400fa2ff8571ca
npx ts-node src/scripts/TerminateCallSessionMonitorTest.ts



## Google docs link:
https://docs.google.com/document/d/1KDfiCvyOiYMmg5A1sj6P2BvHX_6CiuUvIK_mPFz0KJI/edit?usp=sharing

## Google sheets for testing link:
https://docs.google.com/spreadsheets/d/1R5pD9TGMsg8LBWmwQXLuljHDzYtoZdxrJYBAESihUls/edit?usp=sharing

## Ngrok command: ngrok http 3000


## Configure Stripe with local hooks and CLI (from their UI)
1. stripe login
2. stripe listen --forward-to localhost:3000/api/public/stripe-webhooks


## Stripe scenarios:
### How a subscription can be stopped:
1. We as admin close it directly in the stripe console.
2. The user cancels it (update the cancel_at_period_end)
3. The payment fails


## Twilio mp3 files conversion:
ffmpeg -y -i ring.mp3 -ar 8000 -ac 1 -f mulaw ring.ulaw



