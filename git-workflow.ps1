Set-Location "c:\Users\CGIT\Desktop\test\trae test\Linear\prompt-library"
Remove-Item -Recurse -Force ".git" -ErrorAction SilentlyContinue
& "C:\Program Files\Git\cmd\git.exe" init
& "C:\Program Files\Git\cmd\git.exe" add .
& "C:\Program Files\Git\cmd\git.exe" commit -m "feat: initial prompt library application with full CRUD, search, templates, and 117 tests"
& "C:\Program Files\Git\cmd\git.exe" branch -M main
& "C:\Program Files\Git\cmd\git.exe" remote add origin https://github.com/Genius520120/git-demo.git
& "C:\Program Files\Git\cmd\git.exe" pull origin main --allow-unrelated-histories --no-edit
& "C:\Program Files\Git\cmd\git.exe" push -u origin main
& "C:\Program Files\Git\cmd\git.exe" checkout -b feat/prompt-library
& "C:\Program Files\Git\cmd\git.exe" push -u origin feat/prompt-library
