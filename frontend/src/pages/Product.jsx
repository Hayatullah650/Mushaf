
import { useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  ListChecks,
  Loader2,
  Target,
  Users,
  Wrench,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Product({ onBack }) {
  const [goal, setGoal] = useState("");

  const [requirements, setRequirements] = useState([]);
  const [features, setFeatures] = useState([]);
  const [userStories, setUserStories] = useState([]);
  const [acceptanceCriteria, setAcceptanceCriteria] = useState([]);
  const [productTasks, setProductTasks] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function post(endpoint, body) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail ||
          `Request failed: ${response.status}`
      );
    }

    return data;
  }

  async function buildProduct() {
    if (!goal.trim()) {
      setError("Enter a product goal first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      setRequirements([]);
      setFeatures([]);
      setUserStories([]);
      setAcceptanceCriteria([]);
      setProductTasks([]);

      // 1. Requirements
      const requirementData = await post(
        "/product/requirements",
        {
          goal: goal.trim(),
        }
      );

      const newRequirements =
        requirementData.requirements || [];

      setRequirements(newRequirements);

      // 2. Features + User Stories
      const featureData = await post(
        "/product/features",
        {
          goal: goal.trim(),
          requirements: newRequirements,
        }
      );

      const newFeatures =
        featureData.features || [];

      const newUserStories =
        featureData.user_stories || [];

      setFeatures(newFeatures);
      setUserStories(newUserStories);

      // 3. Acceptance Criteria
      const criteriaData = await post(
        "/product/acceptance-criteria",
        {
          goal: goal.trim(),
          user_stories: newUserStories,
        }
      );

      const newAcceptanceCriteria =
        criteriaData.acceptance_criteria || [];

      setAcceptanceCriteria(
        newAcceptanceCriteria
      );

      // 4. Product Tasks
      const taskData = await post(
        "/product/tasks",
        {
          goal: goal.trim(),
          acceptance_criteria:
            newAcceptanceCriteria,
        }
      );

      setProductTasks(taskData.tasks || []);
    } catch (error) {
      console.error("Product workflow error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="departments-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">
            Mushaf / PRODUCT
          </span>

          <h1>Product</h1>

          <p className="page-description">
            Turn business goals into executable product work.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            PRODUCT ONLINE
          </div>
        </div>
      </header>

      {/* PRODUCT GOAL */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              PRODUCT SYSTEM
            </span>

            <h3>Product Workflow</h3>
          </div>
        </div>

        <div className="department-grid">
          <article className="department-card">
            <div className="department-card-header">
              <div className="department-identity">
                <div className="department-icon">
                  <Target size={21} />
                </div>

                <div>
                  <h4>Product Goal</h4>
                  <span>START HERE</span>
                </div>
              </div>
            </div>

            <p className="page-description">
              Define the product outcome that the Product
              department needs to turn into executable work.
            </p>

            <textarea
              value={goal}
              onChange={(event) => {
                setGoal(event.target.value);
                setError("");
              }}
              placeholder="Example: Build an AI-powered customer support product"
              rows={4}
              className="product-goal-input"
            />

            <div className="department-card-footer">
              <button
                className="department-open-button"
                onClick={buildProduct}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="spin" />
                    Building Product...
                  </>
                ) : (
                  <>
                    Build Product Workflow
                    <ListChecks size={14} />
                  </>
                )}
              </button>
            </div>
          </article>
        </div>

        {error && (
          <div className="empty-state">
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* REQUIREMENTS */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              PRODUCT DEFINITION
            </span>

            <h3>Requirements</h3>
          </div>
        </div>

        {requirements.length === 0 ? (
          <div className="empty-state">
            <span>
              Requirements will appear after the product
              workflow starts.
            </span>
          </div>
        ) : (
          <div className="department-grid">
            {requirements.map((requirement) => (
              <article
                className="department-card"
                key={requirement.id}
              >
                <div className="department-card-header">
                  <div>
                    <span className="panel-kicker">
                      {requirement.id}
                    </span>

                    <h4>{requirement.title}</h4>
                  </div>

                  <div className="department-status">
                    <span />
                    {requirement.priority?.toUpperCase()}
                  </div>
                </div>

                <p className="page-description">
                  {requirement.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* FEATURES */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              PRODUCT DESIGN
            </span>

            <h3>Features</h3>
          </div>
        </div>

        {features.length === 0 ? (
          <div className="empty-state">
            <span>
              Features will appear after requirements are
              generated.
            </span>
          </div>
        ) : (
          <div className="department-grid">
            {features.map((feature) => (
              <article
                className="department-card"
                key={feature.id}
              >
                <div className="department-card-header">
                  <div>
                    <span className="panel-kicker">
                      {feature.id}
                    </span>

                    <h4>{feature.title}</h4>
                  </div>
                </div>

                <p className="page-description">
                  {feature.description}
                </p>

                <div className="department-meta">
                  <div>
                    <span>Requirement</span>

                    <strong>
                      {feature.requirement_id}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* USER STORIES */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              CUSTOMER NEEDS
            </span>

            <h3>User Stories</h3>
          </div>
        </div>

        {userStories.length === 0 ? (
          <div className="empty-state">
            <span>
              User stories will appear after features are
              generated.
            </span>
          </div>
        ) : (
          <div className="department-grid">
            {userStories.map((story) => (
              <article
                className="department-card"
                key={story.id}
              >
                <div className="department-card-header">
                  <div>
                    <span className="panel-kicker">
                      {story.id}
                    </span>

                    <h4>User Story</h4>
                  </div>

                  <Users size={18} />
                </div>

                <p className="page-description">
                  {story.story}
                </p>

                <div className="department-meta">
                  <div>
                    <span>Feature</span>

                    <strong>
                      {story.feature_id}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ACCEPTANCE CRITERIA */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              VERIFICATION
            </span>

            <h3>Acceptance Criteria</h3>
          </div>
        </div>

        {acceptanceCriteria.length === 0 ? (
          <div className="empty-state">
            <span>
              Acceptance criteria will appear after user
              stories are generated.
            </span>
          </div>
        ) : (
          <div className="department-grid">
            {acceptanceCriteria.map((criterion) => (
              <article
                className="department-card"
                key={criterion.id}
              >
                <div className="department-card-header">
                  <div>
                    <span className="panel-kicker">
                      {criterion.id}
                    </span>

                    <h4>Acceptance Criterion</h4>
                  </div>

                  <CheckCircle2 size={18} />
                </div>

                <p className="page-description">
                  {criterion.description}
                </p>

                <div className="department-meta">
                  <div>
                    <span>User Story</span>

                    <strong>
                      {criterion.user_story_id}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PRODUCT TASKS */}

      <section className="department-section">
        <div className="department-section-header">
          <div>
            <span className="panel-kicker">
              EXECUTION
            </span>

            <h3>Product Tasks</h3>
          </div>
        </div>

        {productTasks.length === 0 ? (
          <div className="empty-state">
            <span>
              Product tasks will appear after acceptance
              criteria are generated.
            </span>
          </div>
        ) : (
          <div className="department-grid">
            {productTasks.map((task) => (
              <article
                className="department-card"
                key={task.id}
              >
                <div className="department-card-header">
                  <div>
                    <span className="panel-kicker">
                      {task.id}
                    </span>

                    <h4>{task.title}</h4>
                  </div>

                  <div className="department-status">
                    <span />
                    {task.status?.toUpperCase()}
                  </div>
                </div>

                <p className="page-description">
                  {task.description}
                </p>

                <div className="department-meta">
                  <div>
                    <span>Acceptance Criteria</span>

                    <strong>
                      {task.acceptance_criteria_id}
                    </strong>
                  </div>

                  <div>
                    <span>Priority</span>

                    <strong>
                      {task.priority?.toUpperCase()}
                    </strong>
                  </div>

                  <div>
                    <span>Status</span>

                    <strong>
                      {task.status?.toUpperCase()}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="department-section">
        <button
          className="secondary-button workspace-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={15} />
          Back to Departments
        </button>
      </section>
    </div>
  );
}

export default Product;


