# Delivery Webhook Service 

---

## Question 1: Bug Breakdown

### Bug #1: Signature Verification Vulnerability  
What it is: Signature was verified using plain string comparison.  

When it causes a problem: It allows attackers to fake requests and is vulnerable to timing attacks.  

Fix: Used HMAC SHA256 with timing safe comparison.  

---

### Bug #2: No Idempotency  
What it is: Same webhook can be processed multiple times.  

When it causes a problem: Duplicate DB updates and duplicate events.  

Fix: Added unique constraint on delivery_id and status.  

---

### Bug #3: Race Condition  
What it is: Check before update is unsafe.  

When it causes a problem: Multiple requests cause duplicate updates.  

Fix: Used DB constraint for atomic operation.  

---

### Bug #4: Blocking Webhook  
What it is: Webhook waits for Redis and API call.  

When it causes a problem: Response delay > 3 sec, courier retries.  

Fix: Moved processing to queue.  

---

### Bug #5: No Validation  
What it is: No input validation.  

When it causes a problem: Invalid data stored in DB.  

Fix: Added schema validation.  

---

### Bug #6: No Retry  
What it is: Failed API calls are lost.  

When it causes a problem: Missing updates.  

Fix: Added retry with queue.  

---

### Bug #7: No Logging  
What it is: No logs for debugging.  

When it causes a problem: Hard to debug production issues.  

Fix: Added structured JSON logging.  

---

## Question 2: Architecture Under Pressure

When 500 requests come:

- Load balancer distributes traffic  
- Redis rate limiter controls per courier  
- API responds immediately  
- Queue stores requests  
- Worker processes jobs  
- DB ensures no duplicates  

Queue helps handle high load and keeps system stable.  

---

## Question 3: Production Failure

If webhook returns 200 but DB not updating:

1. Check worker is running  
2. Check queue jobs  
3. Check worker logs  
4. Check DB connection  
5. Check duplicate constraint  

Most likely issue is worker not running or DB failure.  

---

## Slack Alert Decision

I send Slack alert only when delivery fails first time.

This avoids multiple alerts.

Slack runs in worker so it does not block webhook.

If Slack fails, retry happens and failure is stored in DB.

---

## Observability

- Structured JSON logs added  
- /health endpoint checks DB and Redis  

---

## Unit Test

Basic idempotency test added.

## Overview 

## Queue and Worker Design (BullMQ)

I used BullMQ (Redis-based queue) to handle webhook processing asynchronously.

### Why this is required

The courier API expects a response within 3 seconds. If the webhook takes longer, it retries the request, which can lead to duplicate processing.

To avoid this, I designed the system so that:

- The webhook controller only validates input and pushes the job to the queue
- It responds immediately with HTTP 200
- All heavy processing happens in the worker

### How it works

1. Webhook request comes to the controller
2. Controller pushes the job to BullMQ queue
3. Worker (running as a separate process) listens to the queue
4. Worker processes the job:
   - Applies idempotency check
   - Updates database
   - Publishes Redis event
   - Sends client notification
   - Sends Slack alert if required

### Benefits

- Fast webhook response (prevents retries)
- Handles burst traffic using queue
- Retry mechanism for failures
- Improves reliability and scalability
- Decouples API layer from processing layer
