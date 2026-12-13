<p align="center"><img src="https://i.imgur.com/1Y8Gi0m.png" /></p>
<h3 align="center">Video creation made simple!</h3>
<p align="center">Scale your creative content creation process with ease.</p>

# Videomatik Code Examples

**Looking for examples** to understand how Videomatik works? **You're in the right place!**

This repo aims to show how you can use Videomatik to make powerful **videos** in a **scalable** and **seamlessly** manner. Just pick up the example written in your programming language, open their README and see how to execute them.

All projects have the same goal: to make videos of 5 products that are on special offers. These products are in a file called `products.json`. This file's location varies for each project, but generally it's inside the `data/` folder.

## Getting started

Before you can run any of the projects, you will need an **API key**. In order to get yours, simply go to [Videomatik's dashboard](https://dashboard.videomatik.com.br/), create you **account** and go to the **API keys** tab. You should already see your first API key in the page.

Store the key only in the local environment for the example you run.
Use Node 22.23.4 or a supported newer release. Each sample installs with
`npm ci`. The lockfiles and npm overrides bring maintained transport packages
to the published 2.2.0 SDK. Keep the overrides until a replacement is verified.
Run `npm test` for an offline exercise. Running `npm start` requests real videos.

## Core Concepts

Here, we are going through some core concepts of Videomatik you should **definitely** know about before you start to play with the examples. Let's take a quick look at them.

### Templates

Videomatik is based on **customizable templates** that can be browsed on our [platform](https://dashboard.videomatik.com.br/templates/?category=all&format=all). You can either use any of the **premade** templates or **request us** to use **your own**.

Templates can have multiple **compositions**, which are different resolutions of the video. The most commons compositions are `'default'`, usually a vertical video (1080x1920px), and `'feed'`, which is a square video (1080x1080px).

### Custom JSON

The ***Custom JSON*** is a JSON object, associated with a video Template, which has all the attributes you can edit to customize you video. It usually has the following properties:

  - **images**: Array of objects with Images available to edit.
  - **texts**: Array of objects with Texts available to edit.
  - **shapes**: Array of objects with Shapes available to edit.
  - **colors**: (Optional) Array of objects with Colors available to edit.
  - **toggles**: (Optional) Array of objects with Toggle features available to edit.

*NOTE: Some templates may be available only through the API and their Custom JSON may be different.*

### Video Requests

Having the Custom JSONs in hand, you're all up to go for the ***Video Requests***. As the name suggests, these are the **requests** you make to Videomatik, through the API, to **produce your videos**. It has the following properties on it's body:
  - **templateId**: ID of the video Template which will be rendered.
  - **customJSON**: A JSON object with all the properties of the video that will be customized on the template. It should be corresponding to the Template.
  - **compositionId**: (Optional) ID of the composition of the Template which will be rendered. The default is 'default'.
  - **actions**: (Optional) Actions that should be performed after the video is created. Webhooks go here!

### Actions

The ***actions*** is an array of operations that will be performed on the creation of your video. For now, the server supports only webhook actions.

- Webhooks

You can pass a webhook just like the example below and it will receive a POST request from the server that is rendering your video. You can have multiple webhooks on your video request:
```
actions: [
  {
    type: 'webhook',
    url: 'https://example.invalid/your-private-callback'
  },
  {
    type: 'webhook',
    url: 'https://example.invalid/another-private-callback'
  }
]
```

Use the included loopback tests for development. Send real notifications only to a private callback you control.

The webhook action will be triggered twice, ***when the video starts rendering and when the video finishes.*** In both cases you will receive the ***videoRequestId*** and the ***state*** of the request, which can be "render" or "finished".


```
{
  "videoRequestId": "XXXXXXXX",
  "state": "render"
}
```

When the video finishes you also will receive the ***downloadURL***.


```
{
  "videoRequestId": "XXXXXXXX",
  "state": "finished",
  "downloadURL": "https://storage.videomatik.com.br/videomatik/videos-requests/YYYYYYYY/XXXXXXXX.mp4",
}
```

In case an error occurs while rendering the video, the finished rendering webhook won't be triggered.

## Repository Structure

As previously mentioned, each programming language has it's own folder (such as `'node-javascript'`, `'python'`, `'java'` etc.). If there aren't examples for your programming language, please let us know by **opening an issue**.

For each programming languages, there will be two different examples:

### Polling

The [polling sample](node-javascript/pooling-example) checks one video at a
time, waiting ten seconds between requests. It downloads the result after the
API confirms completion.

### Webhook

The [webhook sample](node-javascript/webhook-example) registers a private
callback path. It uses the request ID to fetch the status and download URL
from the authenticated API. For a live run, supply an HTTPS origin or an
ngrok account token. Only share real callback URLs with Videomatik.

## Contributing

Currently, we are not opening for people outside of Videomatik to produce the examples. If you notice that an example for a programming languague you want doens't exist, please open an issue to let us know! It's gonna be really appreciated :)