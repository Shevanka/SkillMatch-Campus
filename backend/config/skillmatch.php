<?php

return [
    /*
     * Akhiran domain email kampus yang diizinkan saat registrasi.
     * Default "ac.id" menerima seluruh email kampus di Indonesia (mis. student.pens.ac.id, mail.ugm.ac.id).
     */
    'campus_email_suffixes' => array_filter(array_map('trim', explode(',', env('CAMPUS_EMAIL_SUFFIX', 'ac.id')))),

    'frontend_urls' => array_filter(array_map('trim', explode(',', env('FRONTEND_URL', 'http://localhost:5173')))),
];
