const http = require('http');

const data = JSON.stringify({
    tenantId: 'org_3AMbUpOmjwCQO5aNMvUFUsFvTLJ',
    amount: 10,
    phone: '0712345678', // Invalid format
    orderId: 'order-123456'
});

const req = http.request({
    hostname: 'localhost',
    port: 3000,
    path: '/mpesa/stk-push',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
}, res => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => console.log('Response Code:', res.statusCode, 'Body:', body));
});

req.on('error', error => console.error('Error:', error));
req.write(data);
req.end();
