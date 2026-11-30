---
title: Back Up and Restore
short_description: "Take on-demand or scheduled managed backups of a Qdrant Serverless space or collection, and restore them in place or to a new space."
description: "Back up a Qdrant Serverless space or collection on demand or on a schedule, set retention, and restore a backup in place or to a new space."
weight: 70
draft: true
---

# Back Up and Restore

Instead of a snapshots API, Serverless uses managed backups. You can take a backup on demand or schedule backups to run automatically. A backup covers a whole space or a single collection. A backup of a whole space includes collections added to the space later. Backups are stored in the same region as the space, and the space stays fully available while a backup runs.

## Take a Manual Backup

Take a manual backup to capture a space or collection at a specific moment, for example before a change you might want to undo. The backup can be configured to cover the entire space or a single collection, and to be kept permanently or for a set number of days.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

1. Open the space, go to the **Backups** tab, and select **Create Manual Backup**.
2. Under **Backup scope**, choose **Entire space** or **Single collection**.
3. Under **Retention**, keep the backup permanently, or for a number of days.
4. Select **Create Manual Backup**.

The backup appears under **Available Backups** with a status while it runs.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Create the backup with `backup create`. Add `--collection` to back up a single collection, and `--retention-days` to delete the backup after that many days. Without `--retention-days`, the backup is kept until you delete it.

```sh
qcloud serverless space backup create --space-id <SPACE_ID>
```

To follow its status, run `qcloud serverless space backup describe <BACKUP_ID>`.

{{< /tab >}}
{{< /tabs >}}

## Schedule Backups

You can run several schedules on one space to give different collections different retention. Schedules can be paused and resumed without deleting the backups they already produced.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

1. Open the space, go to the **Backups** tab, and select **Create Schedule**.
2. Enter a **Backup Name** of 4 to 128 letters, numbers, spaces, underscores, and dashes.
3. Under **Backup scope**, choose **Entire space** or **Single collection**.
4. Choose a **Frequency**, such as daily, and a **Start Time**, in UTC.
5. Under **Retention**, choose how long to keep each backup. The default is 30 days, and the maximum is 365.
6. Select **Set Backup Schedule**.

The form shows how many backups will exist at the same time with the frequency and retention you chose.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Give the frequency and start time as a cron expression in UTC. The following schedule backs up the `products` collection every day at 02:00 UTC and keeps each backup for 30 days. Without `--retention-days`, the CLI keeps backups until you delete them.

```sh
qcloud serverless space backup schedule create --space-id <SPACE_ID> \
  --name products-nightly --schedule "0 2 * * *" --collection products --retention-days 30
```

To pause a schedule, run `qcloud serverless space backup schedule update <SCHEDULE_ID> --space-id <SPACE_ID> --pause`. Use `--resume` to start it again.

{{< /tab >}}
{{< /tabs >}}

## Restore

You can restore a backup two ways:

- **In place**, over the space it came from
- **To a new space**, which must have a name not already in use, in the same region

Restoring to a new space is the safer option when you're recovering from a mistake, because the original stays untouched while you check the restored data. Restoring in place overwrites what's there.

When you restore a collection backup in place, it replaces only that collection, and the other collections in the space stay as they are. When you restore it to a new space, the new space holds only that collection.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

1. Open the space and go to the **Backups** tab. Under **Available Backups**, open the backup's actions menu (**…**).
2. Choose how to restore:
   - To restore in place, select **Restore to Existing Space**. Type the space name to confirm, then select **Restore**.
   - To restore to a new space, select **Create New Space from Backup**. Enter a **New Space Name**, or keep the generated one, then select **Create new Space**.

The **Restores** section of the **Backups** tab shows the progress of each restore.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Find the backup ID with `qcloud serverless space backup list --space-id <SPACE_ID>`, then restore it. Restoring in place asks for confirmation unless you add `--force`.

```sh
# In place
qcloud serverless space backup restore trigger <BACKUP_ID>

# To a new space
qcloud serverless space create-from-backup --backup-id <BACKUP_ID> --name my-restored-space --wait
```

To follow the progress of a restore in place, run `qcloud serverless space backup restore list`.

{{< /tab >}}
{{< /tabs >}}

## Delete a Backup

Backups with a retention period are deleted automatically when it ends. Permanent backups are kept until you manually delete them.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

Open the space and go to the **Backups** tab. Under **Available Backups**, open the backup's actions menu (**…**) and select **Delete Backup**.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Delete the backup with `backup delete`. The command asks for confirmation unless you add `--force`.

```sh
qcloud serverless space backup delete <BACKUP_ID>
```

{{< /tab >}}
{{< /tabs >}}

Deletion is permanent, so a deleted backup can't be restored.
