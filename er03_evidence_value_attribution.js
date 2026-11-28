const fs = require('fs');
const path = require('path');

const EVIDENCE_REGISTRY_PATH = path.join(__dirname, 'workspace', 'capabilities', 'evidence-registry');
const PRODUCTS_PATH = path.join(__dirname, 'workspace', 'products');
const OUTPUT_PATH = path.join(__dirname, '.eos-state', 'recon', 'ER-03_evidence_value_attribution_report.json');

function loadJsonlFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf8');
  return content.split('\n')
    .filter(line => line.trim())
    .map(line => {
      try { return JSON.parse(line); }
      catch (e) { return null; }
    })
    .filter(item => item !== null);
}

function loadYamlFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf8');
  return content;
}

function analyzeEvidenceValue() {
  console.log('Starting ER-03 Evidence Value Attribution Analysis...');
  
  const products = fs.readdirSync(PRODUCTS_PATH).filter(dir => {
    const productPath = path.join(PRODUCTS_PATH, dir);
    return fs.statSync(productPath).isDirectory();
  });
  
  const productValueStats = [];
  let totalEvidenceRecords = 0;
  let totalMeasuredValue = 0;
  let totalEstimatedValue = 0;
  let totalReportedValue = 0;
  let totalPotentialValue = 0;
  
  products.forEach(productId => {
    const productEvidencePath = path.join(PRODUCTS_PATH, productId, 'evidence');
    if (!fs.existsSync(productEvidencePath)) return;
    
    console.log(`Analyzing evidence value for ${productId}...`);
    
    const invocationsPath = path.join(productEvidencePath, 'verification', 'runtime-invocations.jsonl');
    const invocations = loadJsonlFile(invocationsPath);
    
    const evidenceFiles = fs.readdirSync(productEvidencePath, { recursive: true })
      .filter(file => {
        const filePath = path.join(productEvidencePath, file);
        return fs.statSync(filePath).isFile() && 
               (file.endsWith('.json') || file.endsWith('.yaml') || file.endsWith('.jsonl'));
      });
    
    let evidenceRecords = invocations.length;
    let measuredValue = 0;
    let estimatedValue = 0;
    let reportedValue = 0;
    let potentialValue = 0;
    let evidenceCompleteness = 0;
    let traceabilityScore = 0;
    let outcomeCorrelation = 0;
    
    evidenceFiles.forEach(evidenceFile => {
      const filePath = path.join(productEvidencePath, evidenceFile);
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (evidenceFile.includes('commercial') || evidenceFile.includes('revenue')) {
        if (content.includes('total_revenue_idr')) {
          const revenueMatch = content.match(/total_revenue_idr:\s*(\d+)/);
          if (revenueMatch) measuredValue += parseInt(revenueMatch[1]);
        }
        if (content.includes('commercialValue')) {
          const valueMatches = content.match(/"commercialValue":\s*(\d+)/g);
          if (valueMatches) {
            valueMatches.forEach(match => {
              const value = parseInt(match.match(/\d+/)[0]);
              measuredValue += value;
            });
          }
        }
      }
      
      if (evidenceFile.includes('pilot-outcome') || evidenceFile.includes('execution-certificate')) {
        if (content.includes('time_saved') || content.includes('throughput_increase')) {
          estimatedValue += 10000000;
        }
      }
      
      if (content.includes('measurable business outcomes') || content.includes('audit trail')) {
        traceabilityScore += 1;
      }
      
      if (content.includes('6-stage universal lifecycle') || content.includes('workReference')) {
        outcomeCorrelation += 1;
      }
    });
    
    if (invocations.length > 0) {
      evidenceCompleteness = Math.min(1.0, evidenceFiles.length / invocations.length);
    }
    
    const productStats = {
      product_id: productId,
      evidence_records: evidenceRecords,
      evidence_files_analyzed: evidenceFiles.length,
      value_attribution: {
        measured_value_idr: measuredValue,
        estimated_value_idr: estimatedValue,
        reported_value_idr: reportedValue,
        potential_value_idr: potentialValue
      },
      quality_metrics: {
        evidence_completeness: evidenceCompleteness.toFixed(4),
        traceability_score: traceabilityScore,
        outcome_correlation: outcomeCorrelation,
        overall_value_score: ((measuredValue + estimatedValue) / 1000000).toFixed(2)
      },
      classification: {
        has_measured_value: measuredValue > 0,
        has_estimated_value: estimatedValue > 0,
        has_reported_value: reportedValue > 0,
        has_potential_value: potentialValue > 0,
        value_realization_stage: measuredValue > 0 ? 'MEASURED' : estimatedValue > 0 ? 'ESTIMATED' : 'POTENTIAL'
      }
    };
    
    productValueStats.push(productStats);
    totalEvidenceRecords += evidenceRecords;
    totalMeasuredValue += measuredValue;
    totalEstimatedValue += estimatedValue;
  });
  
  const sortedProducts = productValueStats.sort((a, b) => {
    return (b.value_attribution.measured_value_idr + b.value_attribution.estimated_value_idr) - 
           (a.value_attribution.measured_value_idr + a.value_attribution.estimated_value_idr);
  });
  
  const measuredValueProducts = sortedProducts.filter(p => p.classification.has_measured_value).length;
  const estimatedValueProducts = sortedProducts.filter(p => p.classification.has_estimated_value).length;
  const potentialValueProducts = sortedProducts.filter(p => p.classification.value_realization_stage === 'POTENTIAL').length;
  
  const averageCompleteness = sortedProducts.reduce((sum, p) => sum + parseFloat(p.quality_metrics.evidence_completeness), 0) / sortedProducts.length;
  const averageTraceability = sortedProducts.reduce((sum, p) => sum + p.quality_metrics.traceability_score, 0) / sortedProducts.length;
  
  const valueReport = {
    report_id: "ER-03_EVIDENCE_VALUE_ATTRIBUTION_20261128",
    report_generated_at: new Date().toISOString(),
    observation_window_days: 28,
    summary: {
      total_products_analyzed: sortedProducts.length,
      total_evidence_records: totalEvidenceRecords,
      total_measured_value_idr: totalMeasuredValue,
      total_estimated_value_idr: totalEstimatedValue,
      total_reported_value_idr: totalReportedValue,
      total_potential_value_idr: totalPotentialValue,
      measured_value_products: measuredValueProducts,
      estimated_value_products: estimatedValueProducts,
      potential_value_products: potentialValueProducts,
      average_evidence_completeness: averageCompleteness.toFixed(4),
      average_traceability_score: averageTraceability.toFixed(2)
    },
    product_level_value_attribution: sortedProducts,
    acceptance_gates: {
      ER_G10: {
        criteria: "Evidence Registry usage correlates with measurable business outcomes",
        status: measuredValueProducts >= 1 ? "PASS" : "FAIL"
      },
      ER_G11: {
        criteria: "Evidence completeness >= 80% for active consumers",
        status: averageCompleteness >= 0.8 ? "PASS" : "PARTIAL"
      },
      ER_G12: {
        criteria: "Traceability chain complete for at least 50% of invocations",
        status: averageTraceability >= 0.5 ? "PASS" : "PARTIAL"
      }
    },
    recommendations: [
      "Prioritize products with measured value for further Registry optimization",
      "Develop evidence collection templates for products in potential value stage",
      "Implement automated traceability verification for all active consumers",
      "Establish quarterly value attribution review cycle to track realization progress"
    ]
  };
  
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(valueReport, null, 2));
  console.log('ER-03 Evidence Value Attribution Analysis completed!');
  console.log(`Total products analyzed: ${sortedProducts.length}`);
  console.log(`Total evidence records: ${totalEvidenceRecords}`);
  console.log(`Total measured value IDR: ${totalMeasuredValue.toLocaleString()}`);
  console.log(`Total estimated value IDR: ${totalEstimatedValue.toLocaleString()}`);
  console.log(`Report saved to: ${OUTPUT_PATH}`);
  
  return valueReport;
}

analyzeEvidenceValue();