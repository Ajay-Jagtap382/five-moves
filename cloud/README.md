# Keeping phone and laptop in sync

The game keeps progress in the browser. With a Firebase project of your own it also keeps a copy in the cloud, so every device where you sign in with Google shows the same. The free Spark plan is enough for this, and it asks for no payment method. Set it up once, on a computer.

Open <https://console.firebase.google.com/> and sign in with your Google account.

1. **Project.** Create a project named `five-moves`. Read and accept the terms if they appear. Turn Google Analytics off, the game doesn't use it.
2. **Web app.** On the project's overview page, choose the web icon, give it the nickname `five-moves`, leave Hosting unticked and register it. The page shows a block called `firebaseConfig`. Keep it for step 6.
3. **Sign-in.** Open Security > Authentication, then Get started, then the Sign-in method tab. Choose Google, enable it, pick a support email and save.
4. **Address.** In Authentication, open Settings, then Authorized domains. Add the domain of your website, for example `your-name.github.io`.
5. **Database.** Open Databases & Storage > Firestore, choose Create database, keep the name `(default)`, pick a location near you (it can't be changed later) and start in production mode. Then open the Rules tab, replace everything with the text of [firestore.rules](firestore.rules) and publish it.
6. **Connect the game.** Put `apiKey`, `authDomain`, `projectId` and `appId` from step 2 into `src/progress/cloud-config.ts` in place of `null`.

The four values in step 6 are not passwords. Every visitor's browser gets them, and they only say which project to talk to. The rules in step 5 are what protects each player's record: only its owner can read or change it.

## What is saved

One record for each player, in `players/<player id>`: the levels, the checks and the player's own words, as one text. The game writes no name and no email into it. Firebase Authentication itself does keep the Google account's email, so it can recognise the player.

## How two devices are joined

Every change is saved on the device first. A few seconds later it is joined with the record in the cloud, in one transaction. Joining never drops what one side did, and gives the same result in any order. See `src/progress/model.ts` and `src/progress/sync.ts`.
