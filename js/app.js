let currentCourses = [];
let savedTerms = [];
let courseCounter = 0;

function addCourse() {
    const credits = parseInt(document.getElementById('credits').value);
    const gradeSelect = document.getElementById('grade');
    const gradeVal = parseFloat(gradeSelect.value);
    const gradeLetter = gradeSelect.options[gradeSelect.selectedIndex].text;

    if (!credits || credits < 1) { alert('Enter valid credits'); return; }

    courseCounter++;
    const points = credits * gradeVal;
    const status = gradeVal >= 1.0 ? 'Pass' : 'Fail';

    currentCourses.push({ credits, gradeVal, gradeLetter, points, status, id: courseCounter });

    renderTable();
    calculateCurrent();
    document.getElementById('credits').value = '';
    document.getElementById('credits').focus();
}

function removeCourse(id) {
    currentCourses = currentCourses.filter(c => c.id !== id);
    renderTable();
    if (currentCourses.length > 0) {
        calculateCurrent();
    } else {
        document.getElementById('statsBar').classList.remove('visible');
        document.getElementById('gpaTrack').style.display = 'none';
        document.getElementById('headerCGPA').textContent = savedTerms.length ? getOverallCGPA().toFixed(2) : '—';
    }
}

function renderTable() {
    const tbody = document.getElementById('tableBody');
    if (currentCourses.length === 0) {
        tbody.innerHTML = '<div class="empty-state">NO COURSES ADDED YET</div>';
        return;
    }
    tbody.innerHTML = currentCourses.map((c, i) => `
        <div class="course-row">
            <span class="num">${String(i + 1).padStart(2, '0')}</span>
            <span>${c.credits} hr</span>
            <span class="grade">${c.gradeLetter}</span>
            <span style="color:var(--accent);">${c.points.toFixed(2)}</span>
            <span><span class="badge ${c.status === 'Pass' ? 'badge-pass' : 'badge-fail'}">${c.status}</span></span>
            <button class="del-btn" onclick="removeCourse(${c.id})">×</button>
        </div>
    `).join('');
}

function getOverallCGPA() {
    const totalPoints = savedTerms.reduce((s, t) => s + t.totalPoints, 0);
    const totalCredits = savedTerms.reduce((s, t) => s + t.totalCredits, 0);
    return totalCredits > 0 ? totalPoints / totalCredits : 0;
}

function calculateCurrent() {
    if (currentCourses.length === 0) return;

    const tPoints = currentCourses.reduce((s, c) => s + c.points, 0);
    const tCredits = currentCourses.reduce((s, c) => s + c.credits, 0);
    const tGpa = tPoints / tCredits;

    const totalPoints = tPoints + savedTerms.reduce((s, t) => s + t.totalPoints, 0);
    const totalCredits = tCredits + savedTerms.reduce((s, t) => s + t.totalCredits, 0);
    const cgpa = totalPoints / totalCredits;

    document.getElementById('termGpaVal').textContent = tGpa.toFixed(2);
    document.getElementById('termPointsVal').textContent = tPoints.toFixed(2);
    document.getElementById('cgpaVal').textContent = cgpa.toFixed(2);
    document.getElementById('headerCGPA').textContent = cgpa.toFixed(2);

    const pct = Math.min((cgpa / 4.0) * 100, 100);
    document.getElementById('gpaFill').style.width = pct.toFixed(1) + '%';
    document.getElementById('gpaPercent').textContent = pct.toFixed(1) + '%';
    document.getElementById('gpaTrack').style.display = 'block';
    document.getElementById('statsBar').classList.add('visible');
}

function finalizeTerm() {
    if (currentCourses.length === 0) { alert('No courses to save!'); return; }

    const tPoints = currentCourses.reduce((s, c) => s + c.points, 0);
    const tCredits = currentCourses.reduce((s, c) => s + c.credits, 0);

    savedTerms.push({ courses: [...currentCourses], totalPoints: tPoints, totalCredits: tCredits });

    renderHistory();
    currentCourses = [];
    courseCounter = 0;
    renderTable();

    document.getElementById('statsBar').classList.remove('visible');
    document.getElementById('gpaTrack').style.display = 'none';
    document.getElementById('headerCGPA').textContent = getOverallCGPA().toFixed(2);
}

function renderHistory() {
    const area = document.getElementById('historyArea');
    const section = document.getElementById('historySection');

    if (savedTerms.length === 0) { section.style.display = 'none'; return; }
    section.style.display = 'block';

    area.innerHTML = savedTerms.map((term, idx) => {
        const gpa = (term.totalPoints / term.totalCredits).toFixed(2);
        const rows = term.courses.map(c => `
            <div class="term-mini-row">
                <span>${c.credits} hr</span>
                <span class="grade">${c.gradeLetter}</span>
                <span>${c.points.toFixed(2)} pts</span>
                <span class="badge ${c.status === 'Pass' ? 'badge-pass' : 'badge-fail'}">${c.status}</span>
            </div>
        `).join('');

        return `
            <div class="term-block">
                <div class="term-head">
                    <span class="term-name">TERM ${String(idx + 1).padStart(2, '0')}</span>
                    <span class="term-gpa">${gpa}</span>
                </div>
                ${rows}
                <div class="term-footer">
                    <span>CREDITS <strong>${term.totalCredits}</strong></span>
                    <span>POINTS <strong>${term.totalPoints.toFixed(2)}</strong></span>
                    <span>GPA <strong>${gpa}</strong></span>
                </div>
            </div>
        `;
    }).join('');
}

// Allow pressing Enter in credits field to add course
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('credits').addEventListener('keydown', function(e) {
        if (e.key === 'Enter') addCourse();
    });
});
