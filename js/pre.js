/* הספקים – מצב כהה כבר בטעינה (לפי הפעם הקודמת), כדי שדף הטעינה יהיה שחור במצב כהה */
(function () { try { var d = localStorage.getItem('spkDark'); if (d === '1' || (d === null && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)) document.body.classList.add('dark-mode'); } catch (e) {} })();
