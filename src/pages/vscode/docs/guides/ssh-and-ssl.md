---
layout: ../../../../layouts/GuideLayout.astro
title: Connect through an SSH tunnel or with SSL certificates
summary: Reach a database in a private network through a bastion host, or verify the server with a CA certificate and optional client certificate.
area: connections
order: 2
related:
  - explorer
---

Use an SSH tunnel when the database accepts connections only from inside a private network, such as an RDS instance in a VPC, and you can log in to a bastion host that can reach it. Use SSL certificate verification when you want more than encryption: confirming the server is the one you meant to reach, or presenting a client certificate.

You end up with a connection that opens the tunnel itself each time it connects, or one that verifies the server's certificate before sending credentials. The two combine.

## Before you start

- For a tunnel: a host you can SSH into, a user on it, and a private key file or an SSH agent on your machine. The SSH server must allow port forwarding. Check with `ssh user@host -p port` first.
- For certificates: the CA certificate as a file on disk, plus a client certificate and key if the server requires them.
- A connection you can edit. New connections are created in the **New Connection** form; saved ones open from **Manage Connections**.

## Connect through an SSH tunnel

1. Run [**Manage Connections**](/vscode/docs/reference/commands#postgres-explorer.manageConnections), then use the edit button on the connection's row. For a new one, run [**Add PostgreSQL Connection**](/vscode/docs/reference/commands#postgres-explorer.addConnection). Connections made with **Add Connection from Clipboard URL** or **Import Connection from DATABASE_URL (.env)** have no tunnel until you edit them.
2. Fill in **Host** and **Port** as the bastion sees the database, not as your laptop sees it. For an RDS instance that is the private endpoint, for example `mydb.xxx.region.rds.amazonaws.com` and `5432`.
3. Expand **SSH Tunnel** and tick **Enable SSH Tunnel**.
4. Fill in **SSH Host** (such as `bastion.example.com`), **SSH Port** (22 by default) and **SSH Username**.
5. Under **Sign in with**, choose **Private key file** and enter the **Private Key Path**, for example `~/.ssh/id_ed25519`, or choose **SSH agent**.
6. If the bastion is itself behind another server, tick **Connect through a jump host** and fill in its fields.
7. Press **Test Connection**, then **Add Connection** (or **Save Changes** when editing).

If the key has a passphrase, NexQL asks for it once and keeps it in VS Code's secret storage. Password login to the SSH server is not supported. The database login (**Username**, **Password**) is separate and unchanged.

In the connections table, a tunnelled connection shows `(ssh)` after its host and port.

### Host keys

NexQL remembers the host key of each SSH server and refuses to connect when it changes. Servers in your `~/.ssh/known_hosts` are already trusted, and NexQL never changes that file. For any other server you are asked once. Set `postgresExplorer.ssh.hostKeyChecking` to `accept-new` to record unknown servers without a question, and run **Forget SSH Host Key...** after a server was really replaced.

NexQL Bot and other MCP clients can use SSH connections too, except together with `verify-full`.

## Verify the server with SSL certificates

1. Open the connection form as above and expand **Advanced Options**.
2. Set **SSL Mode**. The modes, in order, are `disable`, `allow`, `prefer`, `require`, `verify-ca` and `verify-full`. Leaving it on **Default (prefer)** behaves as `prefer`.
3. Choose `verify-ca` or `verify-full`. Three fields appear: **CA Certificate Path**, **Client Certificate Path** and **Client Key Path**.
4. Enter the CA certificate path. Add the client certificate and key paths if the server asks for a client certificate.
5. Press **Test Connection**.

Only `verify-ca` and `verify-full` check the server's certificate. `require` encrypts the connection without validating the certificate, and `prefer` and `allow` retry without SSL if the server does not offer it. They never do that on a connection tagged Production.

A client certificate is needed only if your server asks for one. For a managed provider, the CA certificate is enough.

If you use NexQL Sync, passwords and SSH or SSL key paths stay on each device. Enter the paths again on a new machine.

## If something goes wrong

- **"Failed to read private key at ...".** The path is wrong or unreadable. Check the path and its permissions (`chmod 600` on Linux and macOS).
- **"SSH Connection failed: ...".** The text after the colon comes from the SSH client. Check the host, port and username, that the key is accepted for that user, and that the server allows port forwarding.
- **Tunnel connects but the database does not.** The database host is resolved from the bastion. A name or address that only your laptop knows will fail.
- **"CA certificate path is required for SSL mode "verify-ca"."** Fill in **CA Certificate Path**. 
- **"CA certificate file does not exist: ...".** Fix the path. The same message exists for the client files.
- **SSL fails with a certificate error.** The CA does not match the server's chain. Use the provider's CA bundle.
- **"Cannot reach host:port."** With no tunnel, NexQL checks the TCP connection first. With a tunnel enabled that check is skipped, so failures show up as SSH errors instead.
